const { query, queryOne, execute } = require('../database/db');
const { ReminderScheduler } = require('../services/reminderScheduler');

exports.getReminders = (req, res) => {
  try {
    const { profile_id, is_active } = req.query;

    let sql = `
      SELECT r.*, p.name as profile_name 
      FROM reminders r
      JOIN family_profiles p ON r.profile_id = p.id
      WHERE r.user_id = ?
    `;
    const params = [req.user.id];

    if (profile_id) {
      sql += ' AND r.profile_id = ?';
      params.push(profile_id);
    }

    if (is_active !== undefined) {
      sql += ' AND r.is_active = ?';
      params.push(is_active === '1' || is_active === 'true' ? 1 : 0);
    }

    sql += ' ORDER BY r.reminder_time ASC, r.created_at DESC';

    const reminders = query(sql, params);
    res.json({ reminders });
  } catch (err) {
    console.error('[Reminders] Get error:', err);
    res.status(500).json({ error: 'Failed to fetch reminders.' });
  }
};

exports.getDueReminders = (req, res) => {
  try {
    const pending = ReminderScheduler.getPendingReminders(req.user.id);
    res.json({ due_reminders: pending });
  } catch (err) {
    console.error('[Reminders] Due reminders error:', err);
    res.status(500).json({ error: 'Failed to check due reminders.' });
  }
};

exports.createReminder = (req, res) => {
  try {
    const {
      profile_id,
      title,
      medicine_name,
      dosage,
      reminder_time,
      start_date,
      end_date,
      frequency = 'daily',
      days_of_week = 'all',
      spoken_reminder_text,
      original_language,
      original_transcript
    } = req.body;

    if (!title || !reminder_time) {
      return res.status(400).json({ error: 'Title and reminder time are required.' });
    }

    const profile = queryOne('SELECT id, preferred_language FROM family_profiles WHERE id = ? AND user_id = ?', [profile_id, req.user.id]);
    if (!profile) {
      return res.status(400).json({ error: 'Invalid profile selected.' });
    }

    const userLang = profile.preferred_language || req.user.preferred_language || 'te';
    
    // Generate spoken reminder text if not provided
    let finalSpoken = spoken_reminder_text;
    if (!finalSpoken) {
      const med = medicine_name || title;
      const dos = dosage ? ` ${dosage}` : '';
      if (userLang === 'te') {
        finalSpoken = `దయచేసి మీ మందు ${med}${dos} వేసుకోండి.`;
      } else if (userLang === 'hi') {
        finalSpoken = `कृपया अपनी दवा ${med}${dos} लें।`;
      } else if (userLang === 'ta') {
        finalSpoken = `தயவுசெய்து உங்கள் மருந்து ${med}${dos} சாப்பிடுங்கள்.`;
      } else if (userLang === 'kn') {
        finalSpoken = `ದಯವಿಟ್ಟು ನಿಮ್ಮ ಔಷಧ ${med}${dos} ತೆಗೆದುಕೊಳ್ಳಿ.`;
      } else if (userLang === 'ml') {
        finalSpoken = `ദയവായി നിങ്ങളുടെ മരുന്ന് ${med}${dos} കഴിക്കുക.`;
      } else {
        finalSpoken = `Please take your medicine ${med}${dos}.`;
      }
    }

    const result = execute(
      `INSERT INTO reminders (
        user_id, profile_id, title, medicine_name, dosage,
        reminder_time, start_date, end_date, frequency, days_of_week,
        is_active, spoken_reminder_text, original_language, original_transcript
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?)`,
      [
        req.user.id,
        profile_id,
        title.trim(),
        medicine_name || title,
        dosage || null,
        reminder_time,
        start_date || new Date().toISOString().split('T')[0],
        end_date || null,
        frequency,
        days_of_week || 'all',
        finalSpoken,
        original_language || userLang,
        original_transcript || null
      ]
    );

    const newReminder = queryOne('SELECT * FROM reminders WHERE id = ?', [Number(result.lastInsertRowid)]);

    res.status(201).json({
      message: 'Reminder scheduled successfully',
      reminder: newReminder
    });
  } catch (err) {
    console.error('[Reminders] Create error:', err);
    res.status(500).json({ error: 'Failed to schedule reminder.' });
  }
};

exports.updateReminder = (req, res) => {
  try {
    const reminderId = req.params.id;
    const existing = queryOne('SELECT id FROM reminders WHERE id = ? AND user_id = ?', [reminderId, req.user.id]);
    if (!existing) {
      return res.status(404).json({ error: 'Reminder not found.' });
    }

    const {
      title,
      medicine_name,
      dosage,
      reminder_time,
      frequency,
      days_of_week,
      is_active,
      spoken_reminder_text
    } = req.body;

    execute(
      `UPDATE reminders 
       SET title = COALESCE(?, title),
           medicine_name = COALESCE(?, medicine_name),
           dosage = COALESCE(?, dosage),
           reminder_time = COALESCE(?, reminder_time),
           frequency = COALESCE(?, frequency),
           days_of_week = COALESCE(?, days_of_week),
           is_active = COALESCE(?, is_active),
           spoken_reminder_text = COALESCE(?, spoken_reminder_text),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = ? AND user_id = ?`,
      [
        title,
        medicine_name,
        dosage,
        reminder_time,
        frequency,
        days_of_week,
        is_active !== undefined ? (is_active ? 1 : 0) : null,
        spoken_reminder_text,
        reminderId,
        req.user.id
      ]
    );

    const updated = queryOne('SELECT * FROM reminders WHERE id = ?', [reminderId]);
    res.json({ message: 'Reminder updated', reminder: updated });
  } catch (err) {
    console.error('[Reminders] Update error:', err);
    res.status(500).json({ error: 'Failed to update reminder.' });
  }
};

exports.deleteReminder = (req, res) => {
  try {
    const reminderId = req.params.id;
    const existing = queryOne('SELECT id FROM reminders WHERE id = ? AND user_id = ?', [reminderId, req.user.id]);
    if (!existing) {
      return res.status(404).json({ error: 'Reminder not found.' });
    }

    execute('DELETE FROM reminders WHERE id = ? AND user_id = ?', [reminderId, req.user.id]);
    res.json({ message: 'Reminder deleted successfully.' });
  } catch (err) {
    console.error('[Reminders] Delete error:', err);
    res.status(500).json({ error: 'Failed to delete reminder.' });
  }
};

exports.handleReminderAction = (req, res) => {
  try {
    const logId = req.params.id;
    const { action, notes } = req.body; // action: 'completed' | 'snoozed'

    const log = queryOne('SELECT * FROM reminder_logs WHERE id = ? AND user_id = ?', [logId, req.user.id]);
    if (!log) {
      return res.status(404).json({ error: 'Notification record not found.' });
    }

    if (action === 'completed') {
      execute(
        `UPDATE reminder_logs 
         SET status = 'completed', action_time = CURRENT_TIMESTAMP, notes = ?
         WHERE id = ?`,
        [notes || 'Marked completed by user', logId]
      );
      return res.json({ message: 'Reminder marked as completed.' });
    } else if (action === 'snoozed') {
      execute(
        `UPDATE reminder_logs 
         SET status = 'snoozed', action_time = CURRENT_TIMESTAMP, notes = ?
         WHERE id = ?`,
        ['Snoozed for 15 minutes', logId]
      );
      return res.json({ message: 'Reminder postponed by 15 minutes.' });
    }

    res.status(400).json({ error: 'Invalid action. Must be completed or snoozed.' });
  } catch (err) {
    console.error('[Reminders] Action error:', err);
    res.status(500).json({ error: 'Failed to update reminder status.' });
  }
};

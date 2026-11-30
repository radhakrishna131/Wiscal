const { processVoiceInput } = require('../services/nlpService');
const { getSpokenConfirmation } = require('../services/translationService');
const { queryOne, execute } = require('../database/db');

exports.processVoice = async (req, res) => {
  try {
    const { transcript, preferred_language, profile_id } = req.body;

    if (!transcript || transcript.trim() === '') {
      return res.status(400).json({ error: 'Voice transcript is required.' });
    }

    const lang = preferred_language || req.user.preferred_language || 'te';
    const parsed = await processVoiceInput(transcript, lang);

    res.json(parsed);
  } catch (err) {
    console.error('[VoiceAssistant] Process error:', err);
    res.status(500).json({ error: 'Failed to process voice command.' });
  }
};

exports.confirmAndSave = async (req, res) => {
  try {
    const {
      intent,
      extracted_data,
      profile_id,
      original_transcript,
      original_language = 'te',
      english_translation
    } = req.body;

    if (!intent || !extracted_data) {
      return res.status(400).json({ error: 'Missing intent or extracted data.' });
    }

    // Verify profile ownership
    const profile = queryOne('SELECT id, preferred_language FROM family_profiles WHERE id = ? AND user_id = ?', [profile_id, req.user.id]);
    if (!profile) {
      return res.status(400).json({ error: 'Invalid profile selected.' });
    }

    const lang = profile.preferred_language || req.user.preferred_language || 'te';
    let savedRecord = null;

    if (intent === 'ADD_MEDICAL_HISTORY') {
      const result = execute(
        `INSERT INTO medical_history (
          user_id, profile_id, category, title, condition,
          original_language, original_transcript, english_translation,
          event_date, is_date_approximate, treatment_received, hospital_name, notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          req.user.id,
          profile_id,
          extracted_data.category || 'Previous Illness',
          extracted_data.title || extracted_data.condition || 'Health Event',
          extracted_data.condition || extracted_data.title || 'Health Event',
          original_language,
          original_transcript || extracted_data.title,
          english_translation || extracted_data.title,
          extracted_data.event_date || null,
          extracted_data.is_date_approximate ? 1 : 0,
          extracted_data.treatment_received || null,
          extracted_data.hospital_name || null,
          extracted_data.notes || null
        ]
      );
      savedRecord = queryOne('SELECT * FROM medical_history WHERE id = ?', [Number(result.lastInsertRowid)]);
    } else if (intent === 'RECORD_MEDICATION') {
      const result = execute(
        `INSERT INTO medications (
          user_id, profile_id, medicine_name, dosage, frequency,
          time_taken, date_taken, reason, original_language, original_transcript, english_translation, notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          req.user.id,
          profile_id,
          extracted_data.medicine_name || 'Prescribed Medicine',
          extracted_data.dosage || '1 tablet',
          extracted_data.frequency || 'As recorded',
          extracted_data.time_taken || null,
          extracted_data.date_taken || new Date().toISOString().split('T')[0],
          extracted_data.reason || null,
          original_language,
          original_transcript || null,
          english_translation || null,
          extracted_data.notes || null
        ]
      );
      savedRecord = queryOne('SELECT * FROM medications WHERE id = ?', [Number(result.lastInsertRowid)]);
    } else if (intent === 'SET_REMINDER') {
      const result = execute(
        `INSERT INTO reminders (
          user_id, profile_id, title, medicine_name, dosage,
          reminder_time, start_date, frequency, days_of_week,
          is_active, spoken_reminder_text, original_language, original_transcript
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?)`,
        [
          req.user.id,
          profile_id,
          extracted_data.title || `Take ${extracted_data.medicine_name}`,
          extracted_data.medicine_name || 'Medicine',
          extracted_data.dosage || '1 tablet',
          extracted_data.reminder_time || '08:00',
          new Date().toISOString().split('T')[0],
          extracted_data.frequency || 'daily',
          extracted_data.days_of_week || 'all',
          extracted_data.spoken_reminder_text || `దయచేసి మీ మందు వేసుకోండి.`,
          original_language,
          original_transcript || null
        ]
      );
      savedRecord = queryOne('SELECT * FROM reminders WHERE id = ?', [Number(result.lastInsertRowid)]);
    }

    const spokenConfirmation = getSpokenConfirmation(intent, extracted_data, lang);

    res.json({
      message: 'Information saved successfully',
      intent,
      saved_record: savedRecord,
      spoken_confirmation: spokenConfirmation
    });
  } catch (err) {
    console.error('[VoiceAssistant] ConfirmSave error:', err);
    res.status(500).json({ error: 'Failed to save confirmed data.' });
  }
};

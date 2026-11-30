const { query, queryOne, execute } = require('../database/db');
const { translateToEnglish } = require('../services/translationService');

exports.getMedications = (req, res) => {
  try {
    const { profile_id, search } = req.query;

    let sql = 'SELECT * FROM medications WHERE user_id = ?';
    const params = [req.user.id];

    if (profile_id) {
      sql += ' AND profile_id = ?';
      params.push(profile_id);
    }

    if (search && search.trim() !== '') {
      sql += ' AND (medicine_name LIKE ? OR reason LIKE ? OR notes LIKE ? OR original_transcript LIKE ?)';
      const s = `%${search.trim()}%`;
      params.push(s, s, s, s);
    }

    sql += ' ORDER BY date_taken DESC, created_at DESC';

    const medications = query(sql, params);
    res.json({ medications });
  } catch (err) {
    console.error('[Medications] Get error:', err);
    res.status(500).json({ error: 'Failed to fetch medications.' });
  }
};

exports.createMedication = async (req, res) => {
  try {
    const {
      profile_id,
      medicine_name,
      dosage,
      frequency,
      time_taken,
      date_taken,
      reason,
      prescribed_by,
      original_language = 'en',
      original_transcript,
      english_translation,
      notes
    } = req.body;

    if (!medicine_name) {
      return res.status(400).json({ error: 'Medicine name is required.' });
    }

    const profile = queryOne('SELECT id FROM family_profiles WHERE id = ? AND user_id = ?', [profile_id, req.user.id]);
    if (!profile) {
      return res.status(400).json({ error: 'Invalid profile selected.' });
    }

    let finalTranslation = english_translation;
    if (original_transcript && (!finalTranslation || finalTranslation.trim() === '')) {
      finalTranslation = await translateToEnglish(original_transcript, original_language);
    }

    const result = execute(
      `INSERT INTO medications (
        user_id, profile_id, medicine_name, dosage, frequency,
        time_taken, date_taken, reason, prescribed_by,
        original_language, original_transcript, english_translation, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        profile_id,
        medicine_name.trim(),
        dosage || '1 tablet',
        frequency || 'As needed',
        time_taken || null,
        date_taken || new Date().toISOString().split('T')[0],
        reason || null,
        prescribed_by || null,
        original_language,
        original_transcript || null,
        finalTranslation || null,
        notes || null
      ]
    );

    const newMedication = queryOne('SELECT * FROM medications WHERE id = ?', [Number(result.lastInsertRowid)]);

    res.status(201).json({
      message: 'Medication record saved successfully',
      medication: newMedication
    });
  } catch (err) {
    console.error('[Medications] Create error:', err);
    res.status(500).json({ error: 'Failed to record medication.' });
  }
};

exports.updateMedication = async (req, res) => {
  try {
    const medId = req.params.id;
    const existing = queryOne('SELECT id FROM medications WHERE id = ? AND user_id = ?', [medId, req.user.id]);
    if (!existing) {
      return res.status(404).json({ error: 'Medication record not found.' });
    }

    const {
      medicine_name,
      dosage,
      frequency,
      time_taken,
      date_taken,
      reason,
      prescribed_by,
      notes
    } = req.body;

    execute(
      `UPDATE medications 
       SET medicine_name = COALESCE(?, medicine_name),
           dosage = COALESCE(?, dosage),
           frequency = COALESCE(?, frequency),
           time_taken = COALESCE(?, time_taken),
           date_taken = COALESCE(?, date_taken),
           reason = COALESCE(?, reason),
           prescribed_by = COALESCE(?, prescribed_by),
           notes = COALESCE(?, notes),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = ? AND user_id = ?`,
      [
        medicine_name,
        dosage,
        frequency,
        time_taken,
        date_taken,
        reason,
        prescribed_by,
        notes,
        medId,
        req.user.id
      ]
    );

    const updated = queryOne('SELECT * FROM medications WHERE id = ?', [medId]);
    res.json({ message: 'Medication updated', medication: updated });
  } catch (err) {
    console.error('[Medications] Update error:', err);
    res.status(500).json({ error: 'Failed to update medication.' });
  }
};

exports.deleteMedication = (req, res) => {
  try {
    const medId = req.params.id;
    const existing = queryOne('SELECT id FROM medications WHERE id = ? AND user_id = ?', [medId, req.user.id]);
    if (!existing) {
      return res.status(404).json({ error: 'Medication record not found.' });
    }

    execute('DELETE FROM medications WHERE id = ? AND user_id = ?', [medId, req.user.id]);
    res.json({ message: 'Medication record deleted successfully.' });
  } catch (err) {
    console.error('[Medications] Delete error:', err);
    res.status(500).json({ error: 'Failed to delete medication.' });
  }
};

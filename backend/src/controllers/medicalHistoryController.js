const { query, queryOne, execute } = require('../database/db');
const { translateToEnglish } = require('../services/translationService');

exports.getMedicalHistory = (req, res) => {
  try {
    const { profile_id, category, search } = req.query;

    let sql = 'SELECT * FROM medical_history WHERE user_id = ?';
    const params = [req.user.id];

    if (profile_id) {
      sql += ' AND profile_id = ?';
      params.push(profile_id);
    }

    if (category && category !== 'all') {
      sql += ' AND category = ?';
      params.push(category);
    }

    if (search && search.trim() !== '') {
      sql += ' AND (title LIKE ? OR condition LIKE ? OR notes LIKE ? OR original_transcript LIKE ? OR english_translation LIKE ?)';
      const s = `%${search.trim()}%`;
      params.push(s, s, s, s, s);
    }

    sql += " ORDER BY CASE WHEN event_date IS NULL OR event_date = '' THEN 0 ELSE 1 END DESC, event_date DESC, created_at DESC";

    const records = query(sql, params);
    res.json({ records });
  } catch (err) {
    console.error('[MedicalHistory] Get error:', err);
    res.status(500).json({ error: 'Failed to fetch medical records.' });
  }
};

exports.createMedicalHistory = async (req, res) => {
  try {
    const {
      profile_id,
      category = 'Previous Illness',
      title,
      condition,
      original_language = 'en',
      original_transcript,
      english_translation,
      event_date,
      is_date_approximate = 0,
      treatment_received,
      hospital_name,
      doctor_name,
      notes
    } = req.body;

    if (!title || !original_transcript) {
      return res.status(400).json({ error: 'Title and transcript are required.' });
    }

    // Verify profile ownership
    const profile = queryOne('SELECT id FROM family_profiles WHERE id = ? AND user_id = ?', [profile_id, req.user.id]);
    if (!profile) {
      return res.status(400).json({ error: 'Invalid profile selection.' });
    }

    let finalTranslation = english_translation;
    if (!finalTranslation || finalTranslation.trim() === '') {
      finalTranslation = await translateToEnglish(original_transcript, original_language);
    }

    const result = execute(
      `INSERT INTO medical_history (
        user_id, profile_id, category, title, condition,
        original_language, original_transcript, english_translation,
        event_date, is_date_approximate, treatment_received, hospital_name, doctor_name, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        profile_id,
        category,
        title,
        condition || title,
        original_language,
        original_transcript,
        finalTranslation,
        event_date || null,
        is_date_approximate ? 1 : 0,
        treatment_received || null,
        hospital_name || null,
        doctor_name || null,
        notes || null
      ]
    );

    const newRecord = queryOne('SELECT * FROM medical_history WHERE id = ?', [Number(result.lastInsertRowid)]);

    res.status(201).json({
      message: 'Medical history record created successfully',
      record: newRecord
    });
  } catch (err) {
    console.error('[MedicalHistory] Create error:', err);
    res.status(500).json({ error: 'Failed to create medical record.' });
  }
};

exports.updateMedicalHistory = async (req, res) => {
  try {
    const recordId = req.params.id;
    const existing = queryOne('SELECT * FROM medical_history WHERE id = ? AND user_id = ?', [recordId, req.user.id]);
    if (!existing) {
      return res.status(404).json({ error: 'Record not found.' });
    }

    const {
      category,
      title,
      condition,
      event_date,
      is_date_approximate,
      treatment_received,
      hospital_name,
      doctor_name,
      notes,
      english_translation
    } = req.body;

    execute(
      `UPDATE medical_history 
       SET category = COALESCE(?, category),
           title = COALESCE(?, title),
           condition = COALESCE(?, condition),
           event_date = COALESCE(?, event_date),
           is_date_approximate = COALESCE(?, is_date_approximate),
           treatment_received = COALESCE(?, treatment_received),
           hospital_name = COALESCE(?, hospital_name),
           doctor_name = COALESCE(?, doctor_name),
           notes = COALESCE(?, notes),
           english_translation = COALESCE(?, english_translation),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = ? AND user_id = ?`,
      [
        category,
        title,
        condition,
        event_date,
        is_date_approximate !== undefined ? (is_date_approximate ? 1 : 0) : null,
        treatment_received,
        hospital_name,
        doctor_name,
        notes,
        english_translation,
        recordId,
        req.user.id
      ]
    );

    const updated = queryOne('SELECT * FROM medical_history WHERE id = ?', [recordId]);
    res.json({ message: 'Record updated', record: updated });
  } catch (err) {
    console.error('[MedicalHistory] Update error:', err);
    res.status(500).json({ error: 'Failed to update medical record.' });
  }
};

exports.deleteMedicalHistory = (req, res) => {
  try {
    const recordId = req.params.id;
    const existing = queryOne('SELECT id FROM medical_history WHERE id = ? AND user_id = ?', [recordId, req.user.id]);
    if (!existing) {
      return res.status(404).json({ error: 'Record not found.' });
    }

    execute('DELETE FROM medical_history WHERE id = ? AND user_id = ?', [recordId, req.user.id]);
    res.json({ message: 'Medical history record deleted successfully.' });
  } catch (err) {
    console.error('[MedicalHistory] Delete error:', err);
    res.status(500).json({ error: 'Failed to delete record.' });
  }
};

const { query, queryOne, execute } = require('../database/db');

exports.getProfiles = (req, res) => {
  try {
    const profiles = query(
      'SELECT * FROM family_profiles WHERE user_id = ? ORDER BY is_primary DESC, id ASC',
      [req.user.id]
    );
    res.json({ profiles });
  } catch (err) {
    console.error('[Profiles] Get error:', err);
    res.status(500).json({ error: 'Failed to fetch profiles.' });
  }
};

exports.createProfile = (req, res) => {
  try {
    const {
      name,
      relationship = 'Other',
      date_of_birth,
      gender,
      preferred_language = 'te',
      blood_group,
      known_allergies,
      emergency_contact
    } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'Profile name is required.' });
    }

    const result = execute(
      `INSERT INTO family_profiles (user_id, name, relationship, date_of_birth, gender, preferred_language, blood_group, known_allergies, emergency_contact, is_primary)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`,
      [
        req.user.id,
        name.trim(),
        relationship,
        date_of_birth || null,
        gender || null,
        preferred_language,
        blood_group || null,
        known_allergies || null,
        emergency_contact || null
      ]
    );

    const newProfile = queryOne('SELECT * FROM family_profiles WHERE id = ?', [Number(result.lastInsertRowid)]);

    res.status(201).json({
      message: 'Family profile created successfully',
      profile: newProfile
    });
  } catch (err) {
    console.error('[Profiles] Create error:', err);
    res.status(500).json({ error: 'Failed to create family profile.' });
  }
};

exports.updateProfile = (req, res) => {
  try {
    const profileId = req.params.id;
    const existing = queryOne('SELECT * FROM family_profiles WHERE id = ? AND user_id = ?', [profileId, req.user.id]);
    if (!existing) {
      return res.status(404).json({ error: 'Profile not found or access denied.' });
    }

    const {
      name,
      relationship,
      date_of_birth,
      gender,
      preferred_language,
      blood_group,
      known_allergies,
      emergency_contact
    } = req.body;

    execute(
      `UPDATE family_profiles 
       SET name = COALESCE(?, name),
           relationship = COALESCE(?, relationship),
           date_of_birth = COALESCE(?, date_of_birth),
           gender = COALESCE(?, gender),
           preferred_language = COALESCE(?, preferred_language),
           blood_group = COALESCE(?, blood_group),
           known_allergies = COALESCE(?, known_allergies),
           emergency_contact = COALESCE(?, emergency_contact),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = ? AND user_id = ?`,
      [
        name,
        relationship,
        date_of_birth,
        gender,
        preferred_language,
        blood_group,
        known_allergies,
        emergency_contact,
        profileId,
        req.user.id
      ]
    );

    const updated = queryOne('SELECT * FROM family_profiles WHERE id = ?', [profileId]);
    res.json({ message: 'Profile updated', profile: updated });
  } catch (err) {
    console.error('[Profiles] Update error:', err);
    res.status(500).json({ error: 'Failed to update profile.' });
  }
};

exports.deleteProfile = (req, res) => {
  try {
    const profileId = req.params.id;
    const existing = queryOne('SELECT * FROM family_profiles WHERE id = ? AND user_id = ?', [profileId, req.user.id]);
    
    if (!existing) {
      return res.status(404).json({ error: 'Profile not found.' });
    }

    if (existing.is_primary === 1) {
      return res.status(400).json({ error: 'The primary profile cannot be deleted.' });
    }

    execute('DELETE FROM family_profiles WHERE id = ? AND user_id = ?', [profileId, req.user.id]);
    res.json({ message: 'Family profile and associated records removed successfully.' });
  } catch (err) {
    console.error('[Profiles] Delete error:', err);
    res.status(500).json({ error: 'Failed to delete profile.' });
  }
};

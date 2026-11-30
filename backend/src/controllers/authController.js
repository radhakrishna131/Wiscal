const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { queryOne, execute, query } = require('../database/db');
const { JWT_SECRET } = require('../middleware/auth');

exports.register = (req, res) => {
  try {
    const {
      email,
      password,
      full_name,
      date_of_birth,
      gender,
      preferred_language = 'te',
      emergency_contact,
      health_notes,
      text_size = 'normal',
      theme = 'light'
    } = req.body;

    if (!email || !password || !full_name) {
      return res.status(400).json({ error: 'Email, password, and full name are required.' });
    }

    // Check if user exists
    const existing = queryOne('SELECT id FROM users WHERE email = ?', [email.toLowerCase().trim()]);
    if (existing) {
      return res.status(400).json({ error: 'An account with this email already exists.' });
    }

    const salt = bcrypt.genSaltSync(10);
    const passwordHash = bcrypt.hashSync(password, salt);

    const userResult = execute(
      `INSERT INTO users (email, password_hash, full_name, date_of_birth, gender, preferred_language, emergency_contact, health_notes, text_size, theme)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        email.toLowerCase().trim(),
        passwordHash,
        full_name.trim(),
        date_of_birth || null,
        gender || null,
        preferred_language,
        emergency_contact || null,
        health_notes || null,
        text_size,
        theme
      ]
    );

    const userId = Number(userResult.lastInsertRowid);

    // Create default primary profile (Self)
    const profileResult = execute(
      `INSERT INTO family_profiles (user_id, name, relationship, date_of_birth, gender, preferred_language, is_primary)
       VALUES (?, ?, 'Self', ?, ?, ?, 1)`,
      [userId, full_name.trim(), date_of_birth || null, gender || null, preferred_language]
    );
    const primaryProfileId = Number(profileResult.lastInsertRowid);

    const token = jwt.sign({ userId }, JWT_SECRET, { expiresIn: '30d' });

    const user = queryOne(
      'SELECT id, email, full_name, date_of_birth, gender, preferred_language, emergency_contact, health_notes, text_size, theme, high_contrast, tts_speed FROM users WHERE id = ?',
      [userId]
    );

    res.status(201).json({
      message: 'Account created successfully',
      token,
      user,
      primaryProfileId
    });
  } catch (err) {
    console.error('[Auth] Register error:', err);
    res.status(500).json({ error: 'Failed to create account.' });
  }
};

exports.login = (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const user = queryOne('SELECT * FROM users WHERE email = ?', [email.toLowerCase().trim()]);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const isValid = bcrypt.compareSync(password, user.password_hash);
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '30d' });

    // Fetch primary profile
    let primaryProfile = queryOne('SELECT id, name FROM family_profiles WHERE user_id = ? AND is_primary = 1', [user.id]);
    if (!primaryProfile) {
      primaryProfile = queryOne('SELECT id, name FROM family_profiles WHERE user_id = ? LIMIT 1', [user.id]);
    }

    // Return sanitized user object
    const { password_hash, ...safeUser } = user;

    res.json({
      message: 'Login successful',
      token,
      user: safeUser,
      primaryProfileId: primaryProfile ? primaryProfile.id : null
    });
  } catch (err) {
    console.error('[Auth] Login error:', err);
    res.status(500).json({ error: 'Failed to sign in.' });
  }
};

exports.getMe = (req, res) => {
  try {
    const user = queryOne(
      'SELECT id, email, full_name, date_of_birth, gender, preferred_language, emergency_contact, health_notes, text_size, theme, high_contrast, tts_speed, created_at FROM users WHERE id = ?',
      [req.user.id]
    );

    const profiles = query('SELECT * FROM family_profiles WHERE user_id = ? ORDER BY is_primary DESC, id ASC', [req.user.id]);

    res.json({
      user,
      profiles
    });
  } catch (err) {
    console.error('[Auth] GetMe error:', err);
    res.status(500).json({ error: 'Failed to retrieve profile.' });
  }
};

exports.updateProfile = (req, res) => {
  try {
    const {
      full_name,
      date_of_birth,
      gender,
      preferred_language,
      emergency_contact,
      health_notes,
      text_size,
      theme,
      high_contrast,
      tts_speed
    } = req.body;

    execute(
      `UPDATE users 
       SET full_name = COALESCE(?, full_name),
           date_of_birth = COALESCE(?, date_of_birth),
           gender = COALESCE(?, gender),
           preferred_language = COALESCE(?, preferred_language),
           emergency_contact = COALESCE(?, emergency_contact),
           health_notes = COALESCE(?, health_notes),
           text_size = COALESCE(?, text_size),
           theme = COALESCE(?, theme),
           high_contrast = COALESCE(?, high_contrast),
           tts_speed = COALESCE(?, tts_speed),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [
        full_name,
        date_of_birth,
        gender,
        preferred_language,
        emergency_contact,
        health_notes,
        text_size,
        theme,
        high_contrast !== undefined ? (high_contrast ? 1 : 0) : null,
        tts_speed,
        req.user.id
      ]
    );

    // Also update primary profile name if full_name was updated
    if (full_name) {
      execute(
        `UPDATE family_profiles 
         SET name = ?, preferred_language = COALESCE(?, preferred_language)
         WHERE user_id = ? AND is_primary = 1`,
        [full_name, preferred_language, req.user.id]
      );
    }

    const updatedUser = queryOne(
      'SELECT id, email, full_name, date_of_birth, gender, preferred_language, emergency_contact, health_notes, text_size, theme, high_contrast, tts_speed FROM users WHERE id = ?',
      [req.user.id]
    );

    res.json({
      message: 'Profile updated successfully',
      user: updatedUser
    });
  } catch (err) {
    console.error('[Auth] Update profile error:', err);
    res.status(500).json({ error: 'Failed to update profile.' });
  }
};

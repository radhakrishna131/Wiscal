const { DatabaseSync } = require('node:sqlite');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const DB_PATH = process.env.DB_PATH || path.join(__dirname, '../../voicecare.db');

// Ensure db directory exists
const dbDir = path.dirname(DB_PATH);
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const db = new DatabaseSync(DB_PATH);

// Enable WAL mode and foreign keys for high performance and integrity
db.exec('PRAGMA foreign_keys = ON;');
db.exec('PRAGMA journal_mode = WAL;');

// Initialize Schema
const schemaPath = path.join(__dirname, 'schema.sql');
const schemaSql = fs.readFileSync(schemaPath, 'utf8');
db.exec(schemaSql);

// Helper for running transactions or queries
function query(sql, params = []) {
  const stmt = db.prepare(sql);
  return stmt.all(...params);
}

function queryOne(sql, params = []) {
  const stmt = db.prepare(sql);
  return stmt.get(...params);
}

function execute(sql, params = []) {
  const stmt = db.prepare(sql);
  return stmt.run(...params);
}

// Seed Demo User if not exists
function seedInitialData() {
  const userCount = queryOne('SELECT COUNT(*) as count FROM users');
  if (userCount.count === 0) {
    console.log('[Database] Seeding initial demonstration account...');
    const salt = bcrypt.genSaltSync(10);
    const passwordHash = bcrypt.hashSync('demo1234', salt);

    const userResult = execute(
      `INSERT INTO users (email, password_hash, full_name, date_of_birth, gender, preferred_language, emergency_contact, health_notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        'demo@voicecare.org',
        passwordHash,
        'Ramesh Kumar',
        '1965-08-15',
        'Male',
        'te', // Telugu default demo
        '+91 9876543210',
        'Mild hypertension, seasonal allergies'
      ]
    );

    const userId = Number(userResult.lastInsertRowid);

    // Primary profile for Self
    const selfProfileResult = execute(
      `INSERT INTO family_profiles (user_id, name, relationship, date_of_birth, gender, preferred_language, blood_group, known_allergies, is_primary)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)`,
      [userId, 'Ramesh Kumar', 'Self', '1965-08-15', 'Male', 'te', 'B+', 'Penicillin']
    );
    const selfProfileId = Number(selfProfileResult.lastInsertRowid);

    // Family Profile: Mother (Lakshmi Amma)
    const motherProfileResult = execute(
      `INSERT INTO family_profiles (user_id, name, relationship, date_of_birth, gender, preferred_language, blood_group, known_allergies, is_primary)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0)`,
      [userId, 'Lakshmi Amma', 'Mother', '1942-03-10', 'Female', 'te', 'O+', 'None']
    );
    const motherProfileId = Number(motherProfileResult.lastInsertRowid);

    // Seed sample medical history for Self
    execute(
      `INSERT INTO medical_history (user_id, profile_id, category, title, condition, original_language, original_transcript, english_translation, event_date, is_date_approximate, treatment_received, hospital_name, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        selfProfileId,
        'Previous Illness',
        'Dengue Fever Recovery',
        'Dengue Fever',
        'te',
        'Naku last year dengue fever vachindi. Hospital lo treatment teesukunna.',
        'I had dengue fever last year. I took treatment in the hospital.',
        '2025-09-12',
        0,
        'IV fluids, platelet monitoring, paracetamol',
        'Apollo Hospital, Hyderabad',
        'Fully recovered. Platelets returned to normal within 10 days.'
      ]
    );

    // Seed sample medication for Self
    execute(
      `INSERT INTO medications (user_id, profile_id, medicine_name, dosage, frequency, time_taken, date_taken, reason, original_language, original_transcript, english_translation, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        selfProfileId,
        'Telmisartan',
        '40mg',
        'Once daily',
        '08:00 AM',
        '2026-11-30',
        'Blood Pressure maintenance',
        'te',
        'Eroju podduna 8 ki BP tablet vesukunna.',
        'I took my blood pressure tablet today morning at 8 AM.',
        'Take after breakfast with warm water.'
      ]
    );

    // Seed sample reminder for Self
    execute(
      `INSERT INTO reminders (user_id, profile_id, title, medicine_name, dosage, reminder_time, start_date, frequency, days_of_week, is_active, spoken_reminder_text, original_language, original_transcript)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?)`,
      [
        userId,
        selfProfileId,
        'Morning BP Tablet',
        'Telmisartan',
        '40mg',
        '08:00',
        '2026-11-01',
        'daily',
        'all',
        'దయచేసి మీ బిపి టాబ్లెట్ Telmisartan 40mg వేసుకోండి.',
        'te',
        'Remind me every morning at 8 AM to take my BP medicine'
      ]
    );

    console.log('[Database] Seed completed successfully with demo user: demo@voicecare.org / demo1234');
  }
}

seedInitialData();

module.exports = {
  db,
  query,
  queryOne,
  execute
};

-- VoiceCare Database Schema
-- Relational design for personal and family health data

PRAGMA foreign_keys = ON;

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  full_name TEXT NOT NULL,
  date_of_birth TEXT,
  gender TEXT,
  preferred_language TEXT NOT NULL DEFAULT 'te',
  emergency_contact TEXT,
  health_notes TEXT,
  text_size TEXT DEFAULT 'normal', -- normal, large, extra-large
  theme TEXT DEFAULT 'light', -- light, dark
  high_contrast INTEGER DEFAULT 0,
  tts_speed REAL DEFAULT 1.0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Family Profiles table (for managing Self and family members independently)
CREATE TABLE IF NOT EXISTS family_profiles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  relationship TEXT NOT NULL, -- Self, Father, Mother, Spouse, Child, Grandparent, Other
  date_of_birth TEXT,
  gender TEXT,
  preferred_language TEXT DEFAULT 'te',
  blood_group TEXT,
  known_allergies TEXT,
  emergency_contact TEXT,
  is_primary INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Medical History table
CREATE TABLE IF NOT EXISTS medical_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  profile_id INTEGER NOT NULL REFERENCES family_profiles(id) ON DELETE CASCADE,
  category TEXT NOT NULL, -- Previous Illness, Symptom, Surgery, Treatment, Allergy, Hospital Visit, Chronic Condition, Other
  title TEXT NOT NULL,
  condition TEXT,
  original_language TEXT NOT NULL, -- te, hi, ta, kn, ml, en
  original_transcript TEXT NOT NULL,
  english_translation TEXT NOT NULL,
  event_date TEXT,
  is_date_approximate INTEGER DEFAULT 0,
  treatment_received TEXT,
  hospital_name TEXT,
  doctor_name TEXT,
  notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Medication Records table
CREATE TABLE IF NOT EXISTS medications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  profile_id INTEGER NOT NULL REFERENCES family_profiles(id) ON DELETE CASCADE,
  medicine_name TEXT NOT NULL,
  dosage TEXT,
  frequency TEXT,
  time_taken TEXT,
  date_taken TEXT,
  reason TEXT,
  prescribed_by TEXT,
  original_language TEXT,
  original_transcript TEXT,
  english_translation TEXT,
  notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Smart Medication Reminders table
CREATE TABLE IF NOT EXISTS reminders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  profile_id INTEGER NOT NULL REFERENCES family_profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  medicine_name TEXT,
  dosage TEXT,
  reminder_time TEXT NOT NULL, -- e.g. "08:00" or ISO time
  start_date TEXT NOT NULL,
  end_date TEXT,
  frequency TEXT NOT NULL DEFAULT 'daily', -- once, daily, weekly, custom
  days_of_week TEXT DEFAULT 'all', -- 'all' or comma-separated e.g. 'mon,tue,wed'
  is_active INTEGER NOT NULL DEFAULT 1,
  last_triggered_at DATETIME,
  next_trigger_at DATETIME,
  spoken_reminder_text TEXT,
  original_language TEXT,
  original_transcript TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Reminder Execution Logs
CREATE TABLE IF NOT EXISTS reminder_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  reminder_id INTEGER NOT NULL REFERENCES reminders(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  triggered_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  status TEXT NOT NULL DEFAULT 'pending', -- completed, snoozed, missed, pending
  action_time DATETIME,
  notes TEXT
);

-- Medical Documents table
CREATE TABLE IF NOT EXISTS documents (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  profile_id INTEGER NOT NULL REFERENCES family_profiles(id) ON DELETE CASCADE,
  document_name TEXT NOT NULL,
  category TEXT NOT NULL, -- Prescription, Blood Test Report, X-Ray / Scan, Discharge Summary, Medical Certificate, Insurance, Other
  file_path TEXT NOT NULL,
  file_name TEXT NOT NULL,
  file_type TEXT NOT NULL,
  file_size INTEGER NOT NULL,
  upload_date DATETIME DEFAULT CURRENT_TIMESTAMP,
  description TEXT,
  extracted_text TEXT,
  associated_record_id INTEGER REFERENCES medical_history(id) ON DELETE SET NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for fast querying & security isolation
CREATE INDEX IF NOT EXISTS idx_family_profiles_user ON family_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_med_history_user_profile ON medical_history(user_id, profile_id);
CREATE INDEX IF NOT EXISTS idx_medications_user_profile ON medications(user_id, profile_id);
CREATE INDEX IF NOT EXISTS idx_reminders_user_profile ON reminders(user_id, profile_id);
CREATE INDEX IF NOT EXISTS idx_documents_user_profile ON documents(user_id, profile_id);

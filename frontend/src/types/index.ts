export type LanguageCode = 'te' | 'hi' | 'ta' | 'kn' | 'ml' | 'en';

export interface User {
  id: number;
  email: string;
  full_name: string;
  date_of_birth?: string | null;
  gender?: string | null;
  preferred_language: LanguageCode;
  emergency_contact?: string | null;
  health_notes?: string | null;
  text_size: 'normal' | 'large' | 'extra-large';
  theme: 'light' | 'dark';
  high_contrast: number; // 0 or 1
  tts_speed: number;
}

export interface FamilyProfile {
  id: number;
  user_id: number;
  name: string;
  relationship: 'Self' | 'Father' | 'Mother' | 'Spouse' | 'Child' | 'Grandparent' | 'Other';
  date_of_birth?: string | null;
  gender?: string | null;
  preferred_language: LanguageCode;
  blood_group?: string | null;
  known_allergies?: string | null;
  emergency_contact?: string | null;
  is_primary: number;
  created_at?: string;
  updated_at?: string;
}

export interface MedicalHistoryRecord {
  id: number;
  user_id: number;
  profile_id: number;
  category: 'Previous Illness' | 'Symptom' | 'Surgery' | 'Treatment' | 'Allergy' | 'Hospital Visit' | 'Chronic Condition' | 'Other';
  title: string;
  condition?: string;
  original_language: LanguageCode;
  original_transcript: string;
  english_translation: string;
  event_date?: string | null;
  is_date_approximate: number;
  treatment_received?: string | null;
  hospital_name?: string | null;
  doctor_name?: string | null;
  notes?: string | null;
  created_at: string;
  updated_at?: string;
}

export interface MedicationRecord {
  id: number;
  user_id: number;
  profile_id: number;
  medicine_name: string;
  dosage?: string;
  frequency?: string;
  time_taken?: string;
  date_taken?: string;
  reason?: string;
  prescribed_by?: string;
  original_language?: LanguageCode;
  original_transcript?: string;
  english_translation?: string;
  notes?: string;
  created_at: string;
}

export interface Reminder {
  id: number;
  user_id: number;
  profile_id: number;
  profile_name?: string;
  title: string;
  medicine_name?: string;
  dosage?: string;
  reminder_time: string; // HH:MM
  start_date: string;
  end_date?: string;
  frequency: 'once' | 'daily' | 'weekly' | 'custom';
  days_of_week: string;
  is_active: number;
  last_triggered_at?: string;
  spoken_reminder_text?: string;
  original_language?: LanguageCode;
  original_transcript?: string;
  created_at: string;
}

export interface DueReminderNotification {
  log_id: number;
  reminder_id: number;
  title: string;
  medicine_name?: string;
  dosage?: string;
  reminder_time: string;
  spoken_reminder_text?: string;
  frequency: string;
  profile_name: string;
  profile_id: number;
  triggered_at: string;
  status: string;
}

export interface MedicalDocument {
  id: number;
  user_id: number;
  profile_id: number;
  profile_name?: string;
  document_name: string;
  category: 'Prescription' | 'Blood Test Report' | 'X-Ray / Scan' | 'Discharge Summary' | 'Medical Certificate' | 'Insurance' | 'Other';
  file_path: string;
  file_name: string;
  file_type: string;
  file_size: number;
  upload_date: string;
  description?: string;
  extracted_text?: string;
  associated_record_id?: number | null;
}

export interface VoiceAssistantExtractedData {
  category?: string;
  title?: string;
  condition?: string;
  event_date?: string;
  is_date_approximate?: number;
  treatment_received?: string;
  hospital_name?: string;
  medicine_name?: string;
  dosage?: string;
  frequency?: string;
  time_taken?: string;
  date_taken?: string;
  reason?: string;
  reminder_time?: string;
  days_of_week?: string;
  spoken_reminder_text?: string;
  query?: string;
  search_term?: string;
  notes?: string;
}

export interface VoiceAssistantResponse {
  success: boolean;
  intent: 'ADD_MEDICAL_HISTORY' | 'RECORD_MEDICATION' | 'SET_REMINDER' | 'SEARCH_HEALTH';
  original_transcript: string;
  original_language: LanguageCode;
  english_translation: string;
  extracted_data: VoiceAssistantExtractedData;
  requires_confirmation: boolean;
  spoken_confirmation: string;
  clarification_message?: string;
}

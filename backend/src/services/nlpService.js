const { detectLanguage, translateToEnglish, getSpokenConfirmation } = require('./translationService');

// Known common medications list for Indian healthcare context
const COMMON_MEDICATIONS = [
  'Paracetamol', 'Dolo 650', 'Crocin', 'Calpol',
  'Telmisartan', 'Amlodipine', 'Atenolol', 'Metoprolol',
  'Metformin', 'Glimepiride', 'Glycomet',
  'Pantoprazole', 'Omeprazole', 'Rabeprazole', 'Gelusil',
  'Azithromycin', 'Amoxicillin', 'Augmentin', 'Cefixime',
  'Cetirizine', 'Levocetirizine', 'Montair LC', 'Allegra',
  'Thyronorm', 'Eltroxin', 'Atorvastatin', 'Rosuvastatin',
  'Combiflam', 'Ibuprofen', 'Meftal Spas', 'Voveran'
];

// Normalize Time strings into HH:MM (24-hour)
function extractTime(text) {
  if (!text) return '08:00';
  const lower = text.toLowerCase();

  // Match patterns like "8 am", "8:30 pm", "morning 8 ki", "8 baje", "রাত 9 টায়"
  const timeRegex = /(\d{1,2})(?::(\d{2}))?\s*(am|pm|a\.m\.|p\.m\.|baje|ki|manikku|gantalaku)?/i;
  const match = lower.match(timeRegex);

  if (match) {
    let hours = parseInt(match[1], 10);
    const minutes = match[2] ? match[2] : '00';
    const modifier = (match[3] || '').toLowerCase();

    // Check morning / night context
    const isNight = /night|ratri|raat|pm|p\.m\.|evening|sayantram|shaam/i.test(lower);
    const isMorning = /morning|podduna|subah|am|a\.m\.|kaalai|beligge|raavile/i.test(lower);

    if (modifier.includes('pm') || (isNight && hours < 12)) {
      if (hours < 12) hours += 12;
    } else if (modifier.includes('am') || isMorning) {
      if (hours === 12) hours = 0;
    }

    return `${String(hours).padStart(2, '0')}:${minutes}`;
  }

  // Fallbacks based on daypart
  if (/morning|podduna|subah|kaalai|beligge|raavile/i.test(lower)) return '08:00';
  if (/afternoon|madhyahnam|dopahar/i.test(lower)) return '13:00';
  if (/evening|sayantram|shaam/i.test(lower)) return '18:00';
  if (/night|ratri|raat|iravu/i.test(lower)) return '21:00';

  return '08:00';
}

// Extract approximate or exact date/period
function extractDateOrPeriod(text) {
  const lower = text.toLowerCase();
  const today = new Date();
  const yyyy = today.getFullYear();

  if (/last year|గతేడాది|పోయిన సంవత్సరం|पिछले साल|கடந்த ஆண்டு|ಕಳೆದ ವರ್ಷ|കഴിഞ്ഞ വർഷം/i.test(lower)) {
    return { date: `${yyyy - 1}`, isApproximate: true, period: 'Previous year' };
  }
  if (/last month|పోయిన నెల|గత నెల|पिछले महीने/i.test(lower)) {
    return { date: 'Last month', isApproximate: true, period: 'Previous month' };
  }
  if (/yesterday|నిన్న|ninna|kal|netru|innale/i.test(lower)) {
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    return { date: yesterday.toISOString().split('T')[0], isApproximate: false, period: 'Yesterday' };
  }
  if (/today|ఈరోజు|eroju|aaj|indru|indu|innu/i.test(lower)) {
    return { date: today.toISOString().split('T')[0], isApproximate: false, period: 'Today' };
  }

  // Look for year e.g. 2024, 2025
  const yearMatch = text.match(/\b(19\d{2}|20\d{2})\b/);
  if (yearMatch) {
    return { date: yearMatch[1], isApproximate: true, period: yearMatch[1] };
  }

  return { date: today.toISOString().split('T')[0], isApproximate: true, period: 'Recently' };
}

// Extract Medicine Name
function extractMedicineName(text, contextReason = null) {
  // Check against known list
  for (const med of COMMON_MEDICATIONS) {
    const regex = new RegExp(`\\b${med}\\b`, 'i');
    if (regex.test(text)) {
      return med;
    }
  }

  // Filter stop phrases and words
  const stopWords = [
    'today', 'yesterday', 'tomorrow', 'morning', 'night', 'afternoon', 'evening',
    'fever', 'pain', 'doctor', 'hospital', 'treatment', 'remind', 'medicine',
    'dawa', 'mandhu', 'marunthu', 'aushadhi', 'gulika', 'tablets', 'tablet',
    'baje', 'gantalaku', 'ki', 'lo', 'mein', 'maine', 'naku', 'mujhe', 'my', 'every',
    'take', 'took', 'taking', 'hours', 'daily'
  ];

  // Specific pattern for "took [Name] tablet" or "take [Name] tablet"
  const patterns = [
    /(?:took|take|vesukunna|teesukunna|liya|khaya|eduthen)\s+([a-zA-Z0-9\-]+)\s+(?:tablet|goli|mathra|pill)/i,
    /([a-zA-Z0-9\-]+)\s+(?:tablet|capsule|syrup|goli|mathra)\b/i,
    /(?:medicine|tablet)\s+(?:called|named)\s+([a-zA-Z0-9\-]+)/i
  ];

  for (const pat of patterns) {
    const m = text.match(pat);
    if (m && m[1]) {
      const candidate = m[1].trim();
      const lowerCandidate = candidate.toLowerCase();
      if (!stopWords.includes(lowerCandidate) && candidate.length > 2 && !/^\d+$/.test(candidate)) {
        return candidate.charAt(0).toUpperCase() + candidate.slice(1);
      }
    }
  }

  if (contextReason && contextReason !== 'General Health Event') {
    return `${contextReason} Medicine`;
  }

  return 'Prescribed Medicine';
}

// Extract Dosage (e.g. 500mg, 650mg, 1 tablet, 2 pills)
function extractDosage(text) {
  const match = text.match(/\b(\d+(?:\.\d+)?\s*(?:mg|ml|mcg|gm|tablet|tablets|pill|pills|goli|mathra))\b/i);
  if (match) return match[1].toLowerCase();
  
  if (/\b(?:one|1)\s*(?:tablet|pill|goli)\b/i.test(text)) return '1 tablet';
  if (/\b(?:two|2)\s*(?:tablets|pills|golilu)\b/i.test(text)) return '2 tablets';

  return '1 tablet';
}

// Extract Medical Condition or Category
function extractMedicalCondition(text) {
  const lower = text.toLowerCase();
  if (/dengue|డెంగ్యూ|डेंगू/i.test(lower)) return { condition: 'Dengue Fever', category: 'Previous Illness' };
  if (/malaria|మలేరియా|मलेरिया/i.test(lower)) return { condition: 'Malaria', category: 'Previous Illness' };
  if (/typhoid|టైఫాయిడ్|टाइफाइड/i.test(lower)) return { condition: 'Typhoid', category: 'Previous Illness' };
  if (/fever|జ్వరం|బుఖార్|kaichal|jwara|pani/i.test(lower)) return { condition: 'Viral Fever', category: 'Previous Illness' };
  if (/blood pressure|bp|బీపీ|బ్లడ్ ప్రెషర్|రక్తపోటు/i.test(lower)) return { condition: 'Hypertension (High BP)', category: 'Chronic Condition' };
  if (/diabetes|sugar|షుగర్|మధుమేహం/i.test(lower)) return { condition: 'Diabetes', category: 'Chronic Condition' };
  if (/surgery|ఆపరేషన్|सर्जरी|शल्यचिकित्सा/i.test(lower)) return { condition: 'Surgical Procedure', category: 'Surgery' };
  if (/asthma|ఆస్తమా|దమ/i.test(lower)) return { condition: 'Asthma', category: 'Chronic Condition' };
  if (/allergy|అలర్జీ|एलर्जी/i.test(lower)) return { condition: 'Allergy Reaction', category: 'Allergy' };
  if (/fracture|బోన్ క్రాక్|हड्डी टूटना/i.test(lower)) return { condition: 'Bone Fracture', category: 'Treatment' };
  if (/headache|తలనెప్పి|सिरदर्द/i.test(lower)) return { condition: 'Headache / Migraine', category: 'Symptom' };
  if (/cough|దగ్గు|खांसी/i.test(lower)) return { condition: 'Cough & Cold', category: 'Symptom' };

  return { condition: 'General Health Event', category: 'Previous Illness' };
}

/**
 * Main NLP Intent & Entity Parser
 */
async function processVoiceInput(transcript, userPreferredLanguage = 'te') {
  if (!transcript || transcript.trim() === '') {
    return {
      success: false,
      error: 'Empty transcript provided.'
    };
  }

  const detectedLanguage = detectLanguage(transcript);
  const effectiveLang = userPreferredLanguage || detectedLanguage;
  const englishTranslation = await translateToEnglish(transcript, detectedLanguage);

  const lower = (transcript + ' ' + englishTranslation).toLowerCase();

  // 1. Identify Intent
  let intent = 'ADD_MEDICAL_HISTORY';

  // Questions or Searches
  if (
    /mundu eppudaina|eppudaina vachinda|kya mujhe pehle|pehle kabhi|did i have|have i ever|did i take|show me|search|check my records|eppothavathu/i.test(lower) ||
    /(\?|ఎప్పుడు|కనుగొను|ढूंढो|தேடு)/i.test(lower)
  ) {
    intent = 'SEARCH_HEALTH';
  }
  // Reminders
  else if (
    /remind me|reminder|alarm|alert|gurthu cheyyi|yaad dilana|every morning|every day|daily at|schedule reminder/i.test(lower)
  ) {
    intent = 'SET_REMINDER';
  }
  // Medication logs (took medicine, tablet at time, etc.)
  else if (
    /took|taken|tablet vesukunna|tablet teesukunna|dawa li|dawa khayi|goli li|eduthen|kazhichu|tagonde|took paracetamol|took dolo|dosage/i.test(lower) ||
    (/\b(tablet|capsule|syrup)\b/i.test(lower) && /\b(at|ki|baje|time)\b/i.test(lower))
  ) {
    intent = 'RECORD_MEDICATION';
  }

  // 2. Extract Entities per Intent
  let extractedData = {};
  let requiresConfirmation = true;
  let clarificationMessage = null;

  if (intent === 'ADD_MEDICAL_HISTORY') {
    const { condition, category } = extractMedicalCondition(transcript + ' ' + englishTranslation);
    const dateInfo = extractDateOrPeriod(transcript + ' ' + englishTranslation);
    
    // Extract treatment / hospital
    let treatment = null;
    if (/hospital|ఆసుపత్రి|హాస్పిటల్|अस्पताल/i.test(lower)) {
      treatment = 'Hospital admission and treatment';
    } else if (/tablet|medicine|rest|home/i.test(lower)) {
      treatment = 'Medication and home care';
    }

    let hospitalName = null;
    const hospMatch = transcript.match(/([a-zA-Z\s]+(?:Hospital|Clinic|Nursing Home|హాస్పిటల్|ఆసుపత్రి))/i);
    if (hospMatch) {
      hospitalName = hospMatch[1].trim();
    }

    extractedData = {
      category,
      title: condition,
      condition,
      event_date: dateInfo.date,
      is_date_approximate: dateInfo.isApproximate ? 1 : 0,
      treatment_received: treatment || 'Medical care recorded by user',
      hospital_name: hospitalName,
      period_description: dateInfo.period
    };
  } else if (intent === 'RECORD_MEDICATION') {
    const { condition: reason } = extractMedicalCondition(transcript + ' ' + englishTranslation);
    const medicineName = extractMedicineName(transcript + ' ' + englishTranslation, reason);
    const dosage = extractDosage(transcript);
    const timeTaken = extractTime(transcript);
    const dateInfo = extractDateOrPeriod(transcript);

    extractedData = {
      medicine_name: medicineName,
      dosage,
      frequency: 'As recorded',
      time_taken: timeTaken,
      date_taken: dateInfo.date,
      reason: reason !== 'General Health Event' ? reason : 'Relief of symptoms'
    };
  } else if (intent === 'SET_REMINDER') {
    const medicineName = extractMedicineName(transcript + ' ' + englishTranslation);
    const dosage = extractDosage(transcript);
    const reminderTime = extractTime(transcript);
    const frequency = /weekly|వారానికి|हफ्ते/i.test(lower) ? 'weekly' : 'daily';

    extractedData = {
      title: `Take ${medicineName}`,
      medicine_name: medicineName,
      dosage,
      reminder_time: reminderTime,
      frequency,
      days_of_week: 'all',
      spoken_reminder_text: `${medicineName} ${dosage} వేసుకోవడానికి సమయం అయింది.`
    };
  } else if (intent === 'SEARCH_HEALTH') {
    // Extract search keywords
    const { condition } = extractMedicalCondition(transcript + ' ' + englishTranslation);
    const medicine = extractMedicineName(transcript);
    const queryTerm = condition !== 'General Health Event' ? condition : (medicine !== 'Prescribed Medicine' ? medicine : transcript);

    extractedData = {
      query: transcript,
      search_term: queryTerm,
      condition_searched: condition !== 'General Health Event' ? condition : null,
      medicine_searched: medicine !== 'Prescribed Medicine' ? medicine : null
    };
    requiresConfirmation = false;
  }

  // Spoken feedback text in the user's preferred language
  const spokenConfirmation = getSpokenConfirmation(intent, extractedData, effectiveLang);

  return {
    success: true,
    intent,
    original_transcript: transcript,
    original_language: detectedLanguage,
    english_translation: englishTranslation,
    extracted_data: extractedData,
    requires_confirmation: requiresConfirmation,
    spoken_confirmation: spokenConfirmation,
    clarification_message: clarificationMessage
  };
}

module.exports = {
  processVoiceInput,
  extractMedicineName,
  extractDosage,
  extractTime,
  extractDateOrPeriod,
  extractMedicalCondition
};

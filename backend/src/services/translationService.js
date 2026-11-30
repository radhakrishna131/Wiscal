/**
 * VoiceCare Multilingual Translation Service
 * 
 * Provides translation abstraction for 6 languages:
 * Telugu (te), Hindi (hi), Tamil (ta), Kannada (kn), Malayalam (ml), English (en)
 * 
 * Works 100% offline via local rule-based & dictionary engine.
 * Supports pluggable external APIs (OpenAI, Bhashini, Google) if configured.
 */

const MEDICAL_VOCABULARY = {
  // Telugu terms
  te: {
    fever: ['జ్వరం', 'fever', 'jwaram', 'zwaram'],
    dengue: ['డెంగ్యూ', 'డెంగీ', 'dengue', 'dengi'],
    malaria: ['మలేరియా', 'malaria'],
    cough: ['దగ్గు', 'daggu', 'cough'],
    cold: ['జలుబు', 'jalubu', 'cold'],
    headache: ['తలనెప్పి', 'తల నొప్పి', 'talanopoi', 'headache'],
    stomach_pain: ['కడుపు నొప్పి', 'kadupu noppi', 'stomach ache'],
    diabetes: ['షుగర్', 'మధుమేహం', 'sugar', 'diabetes', 'madhumeham'],
    blood_pressure: ['బీపీ', 'రక్తపోటు', 'bp', 'blood pressure', 'rakthapotu'],
    asthma: ['ఆస్తమా', 'దమ్ము', 'asthma'],
    allergy: ['అలర్జీ', 'allergy'],
    tablet: ['టాబ్లెట్', 'మాత్ర', 'tablet', 'goli', 'mathra'],
    medicine: ['మందు', 'మందులు', 'mandhu', 'mandhulu', 'medicine'],
    hospital: ['హాస్పిటల్', 'ఆసుపత్రి', 'hospital', 'aasupathri'],
    doctor: ['డాక్టర్', 'వైద్యులు', 'doctor'],
    treatment: ['చికిత్స', 'ట్రీట్మెంట్', 'treatment', 'chikitsa'],
    yesterday: ['నిన్న', 'yesterday', 'ninna'],
    today: ['ఈరోజు', 'today', 'eroju'],
    tomorrow: ['రేపు', 'tomorrow', 'repu'],
    morning: ['ఉదయం', 'పొద్దున', 'morning', 'udayam', 'podduna'],
    afternoon: ['మధ్యాహ్నం', 'afternoon', 'madhyahnam'],
    night: ['రాత్రి', 'night', 'ratri'],
    last_year: ['గతేడాది', 'పోయిన సంవత్సరం', 'last year', 'poina samvatsaram'],
    last_month: ['గత నెల', 'పోయిన నెల', 'last month', 'poina nela'],
    taken: ['వేసుకున్నా', 'తీసుకున్నా', 'vesukunna', 'teesukunna', 'esukunna'],
    came: ['వచ్చింది', 'vachindi', 'ayindi']
  },
  // Hindi terms
  hi: {
    fever: ['बुखार', 'fever', 'bukhar'],
    dengue: ['डेंगू', 'dengue'],
    malaria: ['मलेरिया', 'malaria'],
    cough: ['खांसी', 'khansi', 'cough'],
    cold: ['जुकाम', 'सरदी', 'jukam', 'sardi', 'cold'],
    headache: ['सिरदर्द', 'sir dard', 'headache'],
    stomach_pain: ['पेट दर्द', 'pet dard', 'stomach ache'],
    diabetes: ['शुगर', 'मधुमेह', 'sugar', 'diabetes'],
    blood_pressure: ['बीपी', 'ब्लड प्रेशर', 'bp', 'blood pressure'],
    asthma: ['दमा', 'अस्थमा', 'asthma', 'dama'],
    allergy: ['एलर्जी', 'allergy'],
    tablet: ['दवा', 'गोली', 'tablet', 'goli', 'medicine'],
    medicine: ['दवाई', 'medicine', 'dawai'],
    hospital: ['अस्पताल', 'hospital', 'aspatal'],
    doctor: ['डॉक्टर', 'हकीम', 'doctor'],
    treatment: ['इलाज', 'treatment', 'ilaaj'],
    yesterday: ['कल', 'yesterday', 'kal'],
    today: ['आज', 'today', 'aaj'],
    tomorrow: ['कल', 'tomorrow', 'kal'],
    morning: ['सुबह', 'morning', 'subah'],
    afternoon: ['दोपहर', 'afternoon', 'dopahar'],
    night: ['रात', 'night', 'raat'],
    last_year: ['पिछले साल', 'last year', 'pichle saal'],
    last_month: ['पिछले महीने', 'last month', 'pichle mahine'],
    taken: ['ली', 'खाई', 'liya', 'khaya', 'li'],
    came: ['आया', 'हुआ', 'hua', 'aaya']
  },
  // Tamil terms
  ta: {
    fever: ['காய்ச்சல்', 'fever', 'kaichal'],
    dengue: ['டெங்கு', 'dengue'],
    malaria: ['மலேரியா', 'malaria'],
    cough: ['இருமல்', 'irumal', 'cough'],
    cold: ['சளி', 'sali', 'cold'],
    headache: ['தலைவலி', 'thalaivali', 'headache'],
    stomach_pain: ['வயிற்று வலி', 'vayitru vali'],
    diabetes: ['சர்க்கரை நோய்', 'sugar', 'diabetes'],
    blood_pressure: ['இரத்த அழுத்தம்', 'bp', 'blood pressure'],
    tablet: ['மாத்திரை', 'tablet', 'mathirai'],
    medicine: ['மருந்து', 'marunthu', 'medicine'],
    hospital: ['மருத்துவமனை', 'hospital'],
    yesterday: ['நேற்று', 'yesterday', 'netru'],
    today: ['இன்று', 'today', 'indru'],
    morning: ['காலை', 'morning', 'kaalai'],
    night: ['இரவு', 'night', 'iravu'],
    last_year: ['கடந்த ஆண்டு', 'last year', 'sendra varudam'],
    taken: ['எடுத்தேன்', 'சாப்பிட்டேன்', 'eduthen', 'sappitten']
  },
  // Kannada terms
  kn: {
    fever: ['ಜ್ವರ', 'fever', 'jwara'],
    dengue: ['ಡೆಂಗ್ಯೂ', 'dengue'],
    cough: ['ಕೆಮ್ಮು', 'kemmu', 'cough'],
    cold: ['ಶೀತ', 'sheetha', 'cold'],
    headache: ['ತಲೆನೋವು', 'talenovu', 'headache'],
    stomach_pain: ['ಹೊಟ್ಟೆ ನೋವು', 'hotte novu'],
    tablet: ['ಮಾತ್ರೆ', 'tablet', 'maathre'],
    medicine: ['ಔಷಧಿ', 'aushadhi', 'medicine'],
    hospital: ['ಆಸ್ಪತ್ರೆ', 'hospital', 'aaspatre'],
    yesterday: ['ನಿನ್ನೆ', 'yesterday', 'ninne'],
    today: ['ಇಂದು', 'today', 'indu'],
    morning: ['ಬೆಳಿಗ್ಗೆ', 'morning', 'beligge'],
    night: ['ರಾತ್ರಿ', 'night', 'raatri'],
    last_year: ['ಕಳೆದ ವರ್ಷ', 'last year', 'kaleda varsha'],
    taken: ['ತಗೊಂಡೆ', 'ತೆಗೆದುಕೊಂಡೆ', 'tagonde']
  },
  // Malayalam terms
  ml: {
    fever: ['പനി', 'fever', 'pani'],
    dengue: ['ഡെങ്കിപ്പനി', 'dengue'],
    cough: ['ചുമ', 'chuma', 'cough'],
    cold: ['ജലദോഷം', 'jaladhosham', 'cold'],
    headache: ['തലവേദന', 'thalavedhana', 'headache'],
    tablet: ['ഗുളിക', 'tablet', 'gulika'],
    medicine: ['മരുന്ന്', 'marunnu', 'medicine'],
    hospital: ['ആശുപത്രി', 'hospital', 'aashupathri'],
    yesterday: ['ഇന്നലെ', 'yesterday', 'innale'],
    today: ['ഇന്ന്', 'today', 'innu'],
    morning: ['രാവിലെ', 'morning', 'raavile'],
    night: ['രാത്രി', 'night', 'raathri'],
    last_year: ['കഴിഞ്ഞ വർഷം', 'last year', 'kazhinja varsham'],
    taken: ['കഴിച്ചു', 'kazhichu']
  }
};

/**
 * Detect script / language family
 */
function detectLanguage(text) {
  if (!text || typeof text !== 'string') return 'en';
  
  // Telugu Unicode: \u0C00-\u0C7F
  if (/[\u0C00-\u0C7F]/.test(text)) return 'te';
  // Devanagari (Hindi) Unicode: \u0900-\u097F
  if (/[\u0900-\u097F]/.test(text)) return 'hi';
  // Tamil Unicode: \u0B80-\u0BFF
  if (/[\u0B80-\u0BFF]/.test(text)) return 'ta';
  // Kannada Unicode: \u0C80-\u0CFF
  if (/[\u0C80-\u0CFF]/.test(text)) return 'kn';
  // Malayalam Unicode: \u0D00-\u0D7F
  if (/[\u0D00-\u0D7F]/.test(text)) return 'ml';

  // Romanized/Code-mixed detection
  const lower = text.toLowerCase();
  if (/\b(naku|ninna|eroju|vachindi|vesukunna|teesukunna|podduna|cheppandi)\b/.test(lower)) return 'te';
  if (/\b(mujhe|mera|meri|kal|aaj|liya|khaya|subah|hua|tha|baje)\b/.test(lower)) return 'hi';
  if (/\b(enakku|netru|indru|kaalai|eduthen|sappitten)\b/.test(lower)) return 'ta';
  if (/\b(nanage|ninne|indu|beligge|tagonde)\b/.test(lower)) return 'kn';
  if (/\b(enikku|innale|innu|raavile|kazhichu)\b/.test(lower)) return 'ml';

  return 'en';
}

/**
 * Offline rule-based translation to English
 */
function ruleBasedTranslateToEnglish(text, sourceLang) {
  if (!text) return '';
  const lower = text.toLowerCase();

  // Common phrases mapping for full sentence translation
  const phrases = [
    { pattern: /(?:naku|mujhe|enakku|nanage|enikku)?\s*(?:last year|పోయిన సంవత్సరం|గతేడాది|पिछले साल|கடந்த ஆண்டு|ಕಳೆದ ವರ್ಷ|കഴിഞ്ഞ വർഷം)\s*(?:dengue|డెంగ్యూ|डेंगू)\s*(?:fever|జ్వరం|बुखार)?\s*(?:vachindi|tha|hua|aaya|irunthathu)/i,
      translation: 'I had dengue fever last year.' },
    { pattern: /(?:hospital|ఆసుపత్రి|హాస్పిటల్|अस्पताल|மருத்துவமனை)\s*(?:lo|mein|il|alli)?\s*(?:treatment|చికిత్స|इलाज)\s*(?:teesukunna|liya|eduthen|tagonde)/i,
      translation: 'I took treatment in the hospital.' },
    { pattern: /(?:today|eroju|aaj|indru|indu|innu|ఈరోజు|आज|இன்று)\s*(?:morning|ఉదయం|పొద్దున|सुबह|काலை|ಬೆಳಿಗ್ಗೆ|രാവിലെ)?\s*(\d{1,2}(?::\d{2})?\s*(?:am|pm|గంటలకి|baje|manikku)?)\s*(?:ki|baje)?\s*([a-zA-Z0-9]+)\s*(?:tablet|టాబ్లెట్|दवा|గోలీ|మాత్ర|माத்திரை|ഗുളിക)\s*(?:vesukunna|liya|khaya|eduthen|tagonde|kazhichu)/i,
      translation: 'I took medicine tablet today at specified time.' },
    { pattern: /remind me\s*(?:every day|every morning|daily)?\s*(?:at\s*)?(\d{1,2}(?::\d{2})?\s*(?:am|pm)?)\s*(?:to take|for)?\s*(?:my\s*)?([a-zA-Z0-9\s]+)?/i,
      translation: 'Set a reminder to take medication.' },
    { pattern: /(?:naku|mujhe|enakku|nanage|enikku)\s*(?:yesterday|ninna|kal|netru|నిన్న|कल|நேற்று)\s*(?:fever|జ్వరం|बुखार|காய்ச்சல்)\s*(?:vachindi|tha|irunthathu)/i,
      translation: 'I had fever yesterday.' }
  ];

  for (const p of phrases) {
    if (p.pattern.test(lower)) {
      return p.translation;
    }
  }

  // Word-by-word glossing with medical lexicon
  let translated = text;
  
  // Replace time words
  translated = translated
    .replace(/(?:నిన్న|ninna|kal \(yesterday\)|netru|innale)/gi, 'yesterday')
    .replace(/(?:ఈరోజు|eroju|aaj|indru|indu|innu)/gi, 'today')
    .replace(/(?:రేపు|repu|kal \(tomorrow\)|naalai|naale)/gi, 'tomorrow')
    .replace(/(?:ఉదయం|పొద్దున|subah|kaalai|beligge|raavile)/gi, 'morning')
    .replace(/(?:రాత్రి|raat|ratri|iravu|raatri)/gi, 'night')
    .replace(/(?:గతేడాది|పోయిన సంవత్సరం|pichle saal|last year)/gi, 'last year')
    .replace(/(?:జ్వరం|बुखार|kaichal|jwara|pani)/gi, 'fever')
    .replace(/(?:డెంగ్యూ|डेंगू|dengue)/gi, 'dengue')
    .replace(/(?:మలేరియా|मलेरिया|malaria)/gi, 'malaria')
    .replace(/(?:దగ్గు|खांसी|irumal|kemmu|chuma)/gi, 'cough')
    .replace(/(?:జలుబు|जुकाम|sali|sheetha)/gi, 'cold')
    .replace(/(?:తలనెప్పి|తల నొప్పి|सिरदर्द|thalaivali|talenovu)/gi, 'headache')
    .replace(/(?:టాబ్లెట్|మాత్ర|गोली|दवा|mathirai|maathre|gulika)/gi, 'tablet')
    .replace(/(?:మందు|మందులు|दवाई|marunthu|aushadhi|marunnu)/gi, 'medicine')
    .replace(/(?:హాస్పిటల్|ఆసుపత్రి|अस्पताल|maruthuvamanai|aaspatre)/gi, 'hospital')
    .replace(/(?:చికిత్స|ట్రీట్మెంట్|इलाज|treatment)/gi, 'treatment')
    .replace(/(?:వేసుకున్నా|తీసుకున్నా|liya|khaya|eduthen|tagonde|kazhichu)/gi, 'took')
    .replace(/(?:వచ్చింది|hua|tha|aaya)/gi, 'occurred / had');

  return `Transcript translation: ${translated}`;
}

/**
 * Public translation function with optional external AI/Bhashini support
 */
async function translateToEnglish(text, sourceLang = 'auto') {
  if (!text || text.trim() === '') return '';
  const detected = sourceLang === 'auto' ? detectLanguage(text) : sourceLang;

  if (detected === 'en' && !/[^\x00-\x7F]/.test(text) && !/\b(naku|ninna|eroju|mujhe|kal|aaj)\b/i.test(text)) {
    return text;
  }

  // If external translation API is configured (e.g. OpenAI / Google / Bhashini), try it:
  if (process.env.OPENAI_API_KEY) {
    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [
            {
              role: 'system',
              content: 'You are an accurate multilingual medical translator for Indian languages (Telugu, Hindi, Tamil, Kannada, Malayalam, English, and code-mixed formats). Translate the user statement accurately into clean English. Keep medicine names, dosages, and dates accurate. Do not add diagnosis.'
            },
            { role: 'user', content: text }
          ],
          temperature: 0.1
        })
      });
      if (response.ok) {
        const data = await response.json();
        return data.choices[0]?.message?.content?.trim() || ruleBasedTranslateToEnglish(text, detected);
      }
    } catch (err) {
      console.warn('[Translation] External API failed, falling back to local engine:', err.message);
    }
  }

  // Reliable Offline rule-based translation fallback
  return ruleBasedTranslateToEnglish(text, detected);
}

/**
 * Spoken Confirmation Responses in user's chosen language
 */
const CONFIRMATION_TEMPLATES = {
  te: {
    medical_saved: (title) => `మీ ఆరోగ్య వివరాలు "${title}" విజయవంతంగా భద్రపరచబడ్డాయి.`,
    medication_saved: (med) => `మీ మందు రికార్డు "${med}" విజయవంతంగా సేవ్ చేయబడింది.`,
    reminder_saved: (med, time) => `ప్రతిరోజూ ${time} గంటలకు ${med} వేసుకోవడానికి రిమైండర్ సెట్ చేయబడింది.`,
    search_found: (count) => `మీ రికార్డులలో ${count} ఫలితాలు కనుగొనబడ్డాయి.`,
    search_not_found: () => 'క్షమించండి, మీ రికార్డులలో ఎటువంటి సమాచారం కనుగొనబడలేదు.',
    clarify: () => 'దయచేసి మీ వివరాలను మళ్ళీ స్పష్టంగా చెప్పండి.'
  },
  hi: {
    medical_saved: (title) => `आपकी स्वास्थ्य जानकारी "${title}" सफलतापूर्वक सहेज ली गई है।`,
    medication_saved: (med) => `आपकी दवा का रिकॉर्ड "${med}" सुरक्षित रूप से सहेज लिया गया है।`,
    reminder_saved: (med, time) => `रोजाना ${time} बजे ${med} लेने के लिए रिमाइंडर सेट कर दिया गया है।`,
    search_found: (count) => `आपके रिकॉर्ड में ${count} परिणाम मिले हैं।`,
    search_not_found: () => 'क्षमा करें, आपके रिकॉर्ड में कोई मेल नहीं मिला।',
    clarify: () => 'कृपया अपनी जानकारी को पुनः स्पष्ट रूप से कहें।'
  },
  ta: {
    medical_saved: (title) => `உங்கள் மருத்துவ விவரங்கள் "${title}" வெற்றிகரமாக சேமிக்கப்பட்டது.`,
    medication_saved: (med) => `உங்கள் மருந்து பதிவு "${med}" வெற்றிகரமாக சேமிக்கப்பட்டது.`,
    reminder_saved: (med, time) => `தினமும் ${time} மணிக்கு ${med} சாப்பிட நினைவூட்டல் அமைக்கப்பட்டது.`,
    search_found: (count) => `உங்கள் பதிவுகளில் ${count} முடிவுகள் கண்டறியப்பட்டன.`,
    search_not_found: () => 'மன்னிக்கவும், உங்கள் பதிவுகளில் தகவல் எதுவும் கிடைக்கவில்லை.',
    clarify: () => 'தயவுசெய்து உங்கள் விவரங்களை மீண்டும் கூறவும்.'
  },
  kn: {
    medical_saved: (title) => `ನಿಮ್ಮ ಆರೋಗ್ಯ ವಿವರಗಳು "${title}" ಯಶಸ್ವಿಯಾಗಿ ಉಳಿಸಲಾಗಿದೆ.`,
    medication_saved: (med) => `ನಿಮ್ಮ ಔಷಧ ದಾಖಲೆ "${med}" ಯಶಸ್ವಿಯಾಗಿ ಉಳಿಸಲಾಗಿದೆ.`,
    reminder_saved: (med, time) => `ಪ್ರತಿದಿನ ${time} ಕ್ಕೆ ${med} ತೆಗೆದುಕೊಳ್ಳಲು ಜ್ಞಾಪನೆ ಹೊಂದಿಸಲಾಗಿದೆ.`,
    search_found: (count) => `ನಿಮ್ಮ ದಾಖಲೆಗಳಲ್ಲಿ ${count} ಫಲಿತಾಂಶಗಳು ಕಂಡುಬಂದಿವೆ.`,
    search_not_found: () => 'ಕ್ಷಮಿಸಿ, ನಿಮ್ಮ ದಾಖಲೆಗಳಲ್ಲಿ ಯಾವುದೇ ಮಾಹಿತಿ ಕಂಡುಬಂದಿಲ್ಲ.',
    clarify: () => 'ದಯವಿಟ್ಟು ನಿಮ್ಮ ವಿವರಗಳನ್ನು ಮತ್ತೊಮ್ಮೆ ಸ್ಪಷ್ಟವಾಗಿ ಹೇಳಿ.'
  },
  ml: {
    medical_saved: (title) => `നിങ്ങളുടെ ആരോഗ്യ വിവരങ്ങൾ "${title}" വിജയകരമായി സംരക്ഷിച്ചു.`,
    medication_saved: (med) => `നിങ്ങളുടെ മരുന്ന് റെക്കോർഡ് "${med}" വിജയകരമായി സംരക്ഷിച്ചു.`,
    reminder_saved: (med, time) => `എല്ലാ ദിവസവും ${time}-ന് ${med} കഴിക്കാൻ ഓർമ്മപ്പെടുത്തൽ സജ്ജമാക്കി.`,
    search_found: (count) => `നിങ്ങളുടെ രേഖകളിൽ ${count} ഫലങ്ങൾ കണ്ടെത്തി.`,
    search_not_found: () => 'ക്ഷമിക്കണം, നിങ്ങളുടെ രേഖകളിൽ വിവരങ്ങളൊന്നും കണ്ടെത്തിയില്ല.',
    clarify: () => 'ദയവായി നിങ്ങളുടെ വിവരങ്ങൾ വീണ്ടും വ്യക്തമായി പറയുക.'
  },
  en: {
    medical_saved: (title) => `Your health record "${title}" has been saved successfully.`,
    medication_saved: (med) => `Your medication record for "${med}" has been saved.`,
    reminder_saved: (med, time) => `Reminder set to take ${med} at ${time}.`,
    search_found: (count) => `Found ${count} matching records in your health history.`,
    search_not_found: () => 'No matching records were found in your personal health records.',
    clarify: () => 'Please clarify or repeat your details.'
  }
};

function getSpokenConfirmation(intent, data = {}, lang = 'en') {
  const langTemplates = CONFIRMATION_TEMPLATES[lang] || CONFIRMATION_TEMPLATES.en;
  switch (intent) {
    case 'ADD_MEDICAL_HISTORY':
      return langTemplates.medical_saved(data.title || data.condition || 'Record');
    case 'RECORD_MEDICATION':
      return langTemplates.medication_saved(data.medicine_name || 'Medicine');
    case 'SET_REMINDER':
      return langTemplates.reminder_saved(data.medicine_name || data.title || 'Medicine', data.reminder_time || 'scheduled time');
    case 'SEARCH_HEALTH':
      return data.count > 0 ? langTemplates.search_found(data.count) : langTemplates.search_not_found();
    default:
      return langTemplates.medical_saved('Record');
  }
}

module.exports = {
  detectLanguage,
  translateToEnglish,
  getSpokenConfirmation,
  MEDICAL_VOCABULARY
};

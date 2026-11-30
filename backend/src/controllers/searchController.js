const { query, queryOne } = require('../database/db');
const { translateToEnglish, detectLanguage } = require('../services/translationService');
const { extractMedicalCondition, extractMedicineName } = require('../services/nlpService');

// Spoken responses for search results in multiple languages
const SEARCH_RESPONSES = {
  te: {
    found_illness: (condition, date) => `అవును. మీ రికార్డుల ప్రకారం మీరు గతంలో ${condition}${date ? ` (${date} లో)` : ''} అనుభవించినట్లు నమోదై ఉంది.`,
    found_medication: (med, time) => `అవును. మీ రికార్డులలో ${med} మందు${time ? ` (${time} సమయంలో)` : ''} తీసుకున్నట్లు నమోదై ఉంది.`,
    found_document: (doc) => `మీ రికార్డులలో దీనికి సంబంధించిన "${doc}" డాక్యుమెంట్ అందుబాటులో ఉంది.`,
    found_general: (count) => `మీ ఆరోగ్య రికార్డులలో ${count} సరిపోలిన వివరాలు కనుగొనబడ్డాయి.`,
    not_found: () => 'మీ వ్యక్తిగత ఆరోగ్య రికార్డులలో ఎటువంటి సరిపోలిన సమాచారం కనుగొనబడలేదు.'
  },
  hi: {
    found_illness: (condition, date) => `हाँ। आपके रिकॉर्ड के अनुसार आपने पहले ${condition}${date ? ` (${date} में)` : ''} का अनुभव दर्ज किया है।`,
    found_medication: (med, time) => `हाँ। आपके रिकॉर्ड में दर्ज है कि आपने ${med}${time ? ` (${time} पर)` : ''} दवा ली थी।`,
    found_document: (doc) => `आपके रिकॉर्ड में इस संबंध में "${doc}" दस्तावेज़ उपलब्ध है।`,
    found_general: (count) => `आपके स्वास्थ्य रिकॉर्ड में ${count} मेल खाने वाले परिणाम मिले हैं।`,
    not_found: () => 'आपके व्यक्तिगत स्वास्थ्य रिकॉर्ड में कोई संबंधित जानकारी नहीं मिली।'
  },
  ta: {
    found_illness: (condition, date) => `ஆம். உங்கள் பதிவுகளின்படி, நீங்கள் முன்னர் ${condition}${date ? ` (${date} இல்)` : ''} அனுபவித்துள்ளீர்கள்.`,
    found_medication: (med, time) => `ஆம். உங்கள் பதிவுகளில் ${med} மருந்து எடுத்துக்கொண்டதாக உள்ளது.`,
    found_document: (doc) => `உங்கள் பதிவுகளில் "${doc}" ஆவணம் கிடைத்துள்ளது.`,
    found_general: (count) => `உங்கள் பதிவுகளில் ${count} பொருந்தக்கூடிய தகவல்கள் கிடைத்துள்ளன.`,
    not_found: () => 'உங்கள் தனிப்பட்ட சுகாதார பதிவுகளில் எந்த தகவலும் கிடைக்கவில்லை.'
  },
  kn: {
    found_illness: (condition, date) => `ಹೌದು. ನಿಮ್ಮ ದಾಖಲೆಗಳ ಪ್ರಕಾರ ನೀವು ಹಿಂದೆ ${condition}${date ? ` (${date} ನಲ್ಲಿ)` : ''} ಅನುಭವಿಸಿದ್ದೀರಿ.`,
    found_medication: (med, time) => `ಹೌದು. ನಿಮ್ಮ ದಾಖಲೆಗಳಲ್ಲಿ ${med} ಔಷಧ ಸೇವಿಸಿರುವುದಾಗಿ ದಾಖಲಾಗಿದೆ.`,
    found_document: (doc) => `ನಿಮ್ಮ ದಾಖಲೆಗಳಲ್ಲಿ "${doc}" ದಾಖಲೆ ಲಭ್ಯವಿದೆ.`,
    found_general: (count) => `ನಿಮ್ಮ ದಾಖಲೆಗಳಲ್ಲಿ ${count} ಹೊಂದಾಣಿಕೆಯ ವಿವರಗಳು ಕಂಡುಬಂದಿವೆ.`,
    not_found: () => 'ನಿಮ್ಮ ವೈಯಕ್ತಿಕ ಆರೋಗ್ಯ ದಾಖಲೆಗಳಲ್ಲಿ ಯಾವುದೇ ಮಾಹಿತಿ ಕಂಡುಬಂದಿಲ್ಲ.'
  },
  ml: {
    found_illness: (condition, date) => `അതെ. നിങ്ങളുടെ രേഖകൾ പ്രകാരം നിങ്ങൾക്ക് മുൻപ് ${condition}${date ? ` (${date}-ൽ)` : ''} ഉണ്ടായതായി രേഖപ്പെടുത്തിയിട്ടുണ്ട്.`,
    found_medication: (med, time) => `അതെ. നിങ്ങളുടെ രേഖകളിൽ ${med} മരുന്ന് കഴിച്ചതായി രേഖപ്പെടുത്തിയിട്ടുണ്ട്.`,
    found_document: (doc) => `നിങ്ങളുടെ രേഖകളിൽ "${doc}" രേഖ ലഭ്യമാണ്.`,
    found_general: (count) => `നിങ്ങളുടെ ആരോഗ്യ രേഖകളിൽ ${count} അനുയോജ്യമായ വിവരങ്ങൾ കണ്ടെത്തി.`,
    not_found: () => 'നിങ്ങളുടെ വ്യക്തിഗത ആരോഗ്യ രേഖകളിൽ വിവരങ്ങളൊന്നും കണ്ടെത്തിയില്ല.'
  },
  en: {
    found_illness: (condition, date) => `Yes. Your records indicate that you previously recorded ${condition}${date ? ` in ${date}` : ''}.`,
    found_medication: (med, time) => `Yes. Your records show you took ${med}${time ? ` at ${time}` : ''}.`,
    found_document: (doc) => `A related document "${doc}" is available in your medical records.`,
    found_general: (count) => `Found ${count} matching records in your personal health history.`,
    not_found: () => 'No matching records were found in your personal health records.'
  }
};

exports.searchHealthRecords = async (req, res) => {
  try {
    const { query: searchQuery, profile_id, language } = req.body;

    if (!searchQuery || searchQuery.trim() === '') {
      return res.status(400).json({ error: 'Search query is required.' });
    }

    const detected = detectLanguage(searchQuery);
    const targetLang = language || req.user.preferred_language || detected || 'en';
    const englishTranslation = await translateToEnglish(searchQuery, detected);

    // Extract search keywords from both original and translated query
    const { condition } = extractMedicalCondition(searchQuery + ' ' + englishTranslation);
    const medicine = extractMedicineName(searchQuery + ' ' + englishTranslation);

    // Build search keywords list
    const rawTokens = (searchQuery + ' ' + englishTranslation)
      .toLowerCase()
      .replace(/[?.,!]/g, '')
      .split(/\s+/)
      .filter(t => t.length > 2 && !['did', 'have', 'ever', 'had', 'what', 'when', 'show', 'naku', 'mujhe', 'kya', 'tha'].includes(t));

    const keywords = [];
    if (condition && condition !== 'General Health Event') keywords.push(condition);
    if (medicine && medicine !== 'Prescribed Medicine') keywords.push(medicine);
    for (const t of rawTokens) {
      if (!keywords.includes(t)) keywords.push(t);
    }

    // 1. Search Medical History
    let medHistorySql = 'SELECT * FROM medical_history WHERE user_id = ?';
    const medHistoryParams = [req.user.id];
    if (profile_id) {
      medHistorySql += ' AND profile_id = ?';
      medHistoryParams.push(profile_id);
    }

    const allMedicalHistory = query(medHistorySql, medHistoryParams);
    const matchedHistory = allMedicalHistory.filter(item => {
      const hay = `${item.title} ${item.condition} ${item.category} ${item.treatment_received || ''} ${item.hospital_name || ''} ${item.notes || ''} ${item.original_transcript} ${item.english_translation}`.toLowerCase();
      return keywords.some(kw => hay.includes(kw.toLowerCase()));
    });

    // 2. Search Medications
    let medsSql = 'SELECT * FROM medications WHERE user_id = ?';
    const medsParams = [req.user.id];
    if (profile_id) {
      medsSql += ' AND profile_id = ?';
      medsParams.push(profile_id);
    }

    const allMedications = query(medsSql, medsParams);
    const matchedMeds = allMedications.filter(item => {
      const hay = `${item.medicine_name} ${item.reason || ''} ${item.notes || ''} ${item.original_transcript || ''}`.toLowerCase();
      return keywords.some(kw => hay.includes(kw.toLowerCase()));
    });

    // 3. Search Documents
    let docsSql = 'SELECT * FROM documents WHERE user_id = ?';
    const docsParams = [req.user.id];
    if (profile_id) {
      docsSql += ' AND profile_id = ?';
      docsParams.push(profile_id);
    }

    const allDocs = query(docsSql, docsParams);
    const matchedDocs = allDocs.filter(item => {
      const hay = `${item.document_name} ${item.category} ${item.description || ''}`.toLowerCase();
      return keywords.some(kw => hay.includes(kw.toLowerCase()));
    });

    // Synthesize natural language answer
    const totalMatches = matchedHistory.length + matchedMeds.length + matchedDocs.length;
    const respTemplates = SEARCH_RESPONSES[targetLang] || SEARCH_RESPONSES.en;

    let textAnswer = '';
    let spokenAnswer = '';

    if (totalMatches === 0) {
      textAnswer = 'No matching information found in your personal health records. We searched your medical history, medication logs, and documents.';
      spokenAnswer = respTemplates.not_found();
    } else if (matchedHistory.length > 0) {
      const topHistory = matchedHistory[0];
      const conditionName = topHistory.condition || topHistory.title;
      textAnswer = `Yes. Your records indicate that you recorded ${conditionName}${topHistory.event_date ? ` (${topHistory.event_date})` : ''}. Treatment: ${topHistory.treatment_received || 'Recorded in notes'}.`;
      spokenAnswer = respTemplates.found_illness(conditionName, topHistory.event_date);
    } else if (matchedMeds.length > 0) {
      const topMed = matchedMeds[0];
      textAnswer = `Yes. You have a record for ${topMed.medicine_name} (${topMed.dosage || ''}) taken on ${topMed.date_taken || 'date recorded'}${topMed.reason ? ` for ${topMed.reason}` : ''}.`;
      spokenAnswer = respTemplates.found_medication(topMed.medicine_name, topMed.time_taken);
    } else if (matchedDocs.length > 0) {
      const topDoc = matchedDocs[0];
      textAnswer = `Found relevant medical document: "${topDoc.document_name}" in category "${topDoc.category}".`;
      spokenAnswer = respTemplates.found_document(topDoc.document_name);
    } else {
      textAnswer = `Found ${totalMatches} matching items across your health records.`;
      spokenAnswer = respTemplates.found_general(totalMatches);
    }

    res.json({
      query: searchQuery,
      english_query: englishTranslation,
      target_language: targetLang,
      answer_text: textAnswer,
      spoken_answer: spokenAnswer,
      total_matches: totalMatches,
      results: {
        medical_history: matchedHistory,
        medications: matchedMeds,
        documents: matchedDocs
      }
    });
  } catch (err) {
    console.error('[Search] Health search error:', err);
    res.status(500).json({ error: 'Failed to search health records.' });
  }
};

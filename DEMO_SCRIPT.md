# VoiceCare – 3-Minute Video Demonstration Script

This structured script demonstrates all 8 core workflows of VoiceCare in under 3 minutes for hackathon evaluation and video submission.

---

### Step 0: Login / Welcome (0:00 - 0:20)
- **Action:** Open `http://localhost:3000`. Click **"One-Click Demo Account (Evaluator Instant Access)"** or sign in with `demo@voicecare.org` / `demo1234`.
- **Narration:** *"Welcome to VoiceCare: Your Health. Your Language. Your Voice. An AI-powered, multilingual, voice-first healthcare memory assistant built for India."*
- **Visual:** Dashboard loads with greeting *"Hello, Ramesh Kumar!"*, displaying the prominent *"Talk to VoiceCare"* microphone button, upcoming reminders, and recent health activity.

---

### Step 1: Selecting a Language (0:20 - 0:35)
- **Action:** Tap the Language selector dropdown in the header. Select **"తెలుగు (Telugu)"** or **"हिन्दी (Hindi)"**.
- **Narration:** *"VoiceCare supports 6 languages: Telugu, Hindi, Tamil, Kannada, Malayalam, and English. Selecting Telugu instantly updates our navigation, quick actions, and speech feedback to the user's native tongue."*
- **Visual:** Interface labels switch seamlessly to Telugu scripts with high-contrast legibility.

---

### Step 2: Recording Medical History Through Voice (0:35 - 1:00)
- **Action:** Tap the large *"వాయిస్ కేర్‌తో మాట్లాడండి (Talk to VoiceCare)"* microphone button.
- **Spoken Input:** Speak or click the pre-loaded phrase:  
  *"Naku last year dengue fever vachindi. Hospital lo treatment teesukunna."*
- **Visual:** The animated wave bars pulse in teal. The speech is recognized in real-time.
- **Narration:** *"Notice that I spoke in code-mixed Telugu and English. VoiceCare's NLP engine detects the language and extracts the clinical category, the illness, the approximate period, and hospital care."*

---

### Step 3: Viewing Original Transcript & Translation (1:00 - 1:20)
- **Visual:** The **Confirmation Card** appears.
  - Original Transcript: *"Naku last year dengue fever vachindi. Hospital lo treatment teesukunna."*
  - English Translation: *"I had dengue fever last year. I took treatment in the hospital."*
  - Extracted Fields: Category: *Previous Illness*, Condition: *Dengue Fever*, Period: *Previous year*.
- **Action:** Click the audio volume icon next to the original transcript to hear the audio playback. Click **"Confirm & Save"**.
- **Audio Output:** Spoken audio plays: *"మీ ఆరోగ్య వివరాలు 'Dengue Fever' విజయవంతంగా భద్రపరచబడ్డాయి."*
- **Narration:** *"VoiceCare never silently alters user input. It shows the extracted information, asks for user confirmation, and confirms in spoken Telugu."*

---

### Step 4: Recording Medication (1:20 - 1:45)
- **Action:** Navigate to **"మందులు (Medicines)"** tab or tap microphone again.
- **Spoken Input:** *"Today morning 8 ki BP tablet Telmisartan 40mg vesukunna."*
- **Visual:** Confirmation Card extracts: Medicine: *Telmisartan*, Dosage: *40mg*, Time: *08:00 AM*, Reason: *Blood Pressure*.
- **Action:** Click **"Confirm & Save"**.
- **Narration:** *"VoiceCare logs the exact medicine, dosage, and time without clinical guessing. It records what the user took for their personal history."*

---

### Step 5: Creating a Voice Reminder (1:45 - 2:05)
- **Action:** Tap microphone and speak:  
  *"Remind me every morning at 8 AM to take my medicine."*
- **Visual:** The system extracts Reminder: *Take Prescribed Medicine*, Time: *08:00 AM*, Frequency: *Daily*.
- **Action:** Confirm and navigate to **"రిమైండర్లు (Reminders)"** tab.
- **Action:** Click the **"Test Audio"** button next to the reminder.
- **Audio Output:** Two-tone chime rings, followed by localized voice: *"దయచేసి మీ మందు వేసుకోండి."*
- **Narration:** *"Smart reminders can be scheduled by voice. At the scheduled time, VoiceCare plays an audible notification and speaks the reminder in the user's language."*

---

### Step 6: Uploading a Medical Document (2:05 - 2:25)
- **Action:** Switch to **"డాక్యుమెంట్లు (Documents)"** tab. Click **"Upload Document"**.
- **Action:** Select a prescription or lab report file (`PDF` or `JPG`), choose category *"Prescription"*, enter *"Apollo Cardio Prescription"*, and click **"Upload"**.
- **Visual:** Document card appears with preview icon, file size, and upload date. Click **"View / Preview"** to inspect the file.
- **Narration:** *"Prescriptions, blood tests, and scan reports are organized in a secure personal library with instant preview and download."*

---

### Step 7: Searching Saved Health Information (2:25 - 2:45)
- **Action:** Switch to **"ఆరోగ్య శోధన (Search Health)"** tab.
- **Spoken Input:** Tap mic and ask:  
  *"Naku mundu eppudaina dengue vachinda?"*
- **Visual:** VoiceCare queries the authenticated user's records.
- **Result:**
  - Answer: *"Yes. Your records indicate that you recorded Dengue Fever (2025). Treatment: Hospital admission and treatment."*
  - Linked record card displays with original transcript.
- **Narration:** *"Instead of searching through paper files, the user asks in natural speech. VoiceCare retrieves the relevant entry from their private medical memory."*

---

### Step 8: Receiving a Spoken Audio Response (2:45 - 3:00)
- **Audio Output:** VoiceCare automatically speaks the response aloud in Telugu:  
  *"అవును. మీ రికార్డుల ప్రకారం మీరు గతంలో Dengue Fever అనుభవించినట్లు నమోదై ఉంది."*
- **Action:** Show the **Family Profile Switcher** in the header switching between *Ramesh Kumar (Self)* and *Lakshmi Amma (Mother)*, highlighting strict record isolation.
- **Conclusion:** *"VoiceCare bridges the healthcare language divide across India. Your Health. Your Language. Your Voice. Thank you!"*

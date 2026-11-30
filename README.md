# VoiceCare 🩺🗣️

> **"Your Health. Your Language. Your Voice."**
> An AI-powered, multilingual, voice-first personal healthcare management application engineered for diverse communities across India.

[![License: MIT](https://img.shields.io/badge/License-MIT-teal.svg)](https://opensource.org/licenses/MIT)
[![Docker Support](https://img.shields.io/badge/Docker-Ready-2496ED.svg?logo=docker&logoColor=white)](docker-compose.yml)
[![Node.js](https://img.shields.io/badge/Node.js-22%2B-339933.svg?logo=node.js&logoColor=white)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-18-61DAFB.svg?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6.svg?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind-CSS-06B6D4.svg?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

---

### 🎥 16:9 Demo Video & Live Deployment
- **Watch Demo Video (16:9 MP4):** [demo_video_16x9.mp4](demo_video_16x9.mp4) *(Full HD 1280x720 16:9, Light Healthcare Theme, Google AI Studio Voiceover & Keynote Transitions)*
- **Production Live URL (Vercel):** [https://wiscal.vercel.app/](https://wiscal.vercel.app/)
- **Live Interactive Tunnel:** [https://3443653c50c23a9e-49-42-50-251.serveousercontent.com](https://3443653c50c23a9e-49-42-50-251.serveousercontent.com)
- **Evaluator Demo Credentials:** `demo@voicecare.org` / `demo1234`
- **Video Generator Script:** [scripts/generate_demo_video.py](scripts/generate_demo_video.py)

---




## 📖 Table of Contents
1. [Product Vision](#-product-vision)
2. [Key Features](#-key-features)
3. [Supported Indian Languages](#-supported-indian-languages)
4. [Architecture & Technology Stack](#-architecture--technology-stack)
5. [Getting Started & Docker Deployment](#-getting-started--docker-deployment)
6. [Local Development Setup](#-local-development-setup)
7. [Environment Configuration & Fallback Mode](#-environment-configuration--fallback-mode)
8. [Universal Accessibility & Design System](#-universal-accessibility--design-system)
9. [Demonstration Walkthrough (3-Minute Script)](#-demonstration-walkthrough-3-minute-script)
10. [Automated Verification & Testing](#-automated-verification--testing)
11. [Project Deliverables](#-project-deliverables)

---

## 🌟 Product Vision

Managing personal health history, daily prescriptions, and lab test reports in India is filled with friction. The vast majority of healthcare applications are text-heavy, English-only, and complex to navigate. This creates a severe digital barrier for:
- **Elderly individuals** with declining vision or hand tremors.
- **Rural communities & low digital literacy citizens** who find typing medical terms daunting.
- **Non-English speakers** who speak regional languages with code-mixing (e.g. *Hinglish*, *Tenglish*).
- **Caregivers** managing complex medication regimens for their aging parents.

**VoiceCare is a personal health memory assistant.** It enables users to maintain their complete medical records, log medications, schedule smart voice alarms, and retrieve past health memories through natural voice conversations in their mother tongue.

> **Important Clinical Boundary:** VoiceCare is a personal information management and memory system; it does **not** diagnose medical conditions, prescribe drugs, or replace a licensed physician.

---

## 🚀 Key Features

### 1. 🎙️ Multilingual Reusable Voice Assistant
- **Hands-Free Health Logging:** Tap the prominent microphone to record spoken medical events, symptoms, medications, or reminders.
- **Code-Mixing Support:** Understands natural bilingual phrases (e.g., *"Naku yesterday fever vachindi. Morning 8 ki tablet vesukunna."* or *"Mujhe kal fever tha. Maine morning 8 baje tablet li."*).
- **Transcript Preservation:** Never silently alters or deletes original voice transcripts; stores both original language audio/transcript and structured English translation.
- **Explicit Clinical Confirmation:** Displays extracted category, condition, time, and dosage on a Confirmation Card before persisting.

### 2. 📅 Chronological Medical History Timeline
- Track previous illnesses, surgeries, treatments, hospital visits, symptoms, and allergies.
- Supports exact calendar dates or approximate recollections (e.g. *"Last year"*, *"2 months ago"*).
- One-click voice playback of original spoken transcripts and English translations.

### 3. 💊 Medication Tracking & Logs
- Record taken medicines, dosages (e.g. *500mg, 1 tablet*), times, and reasons without clinical guesswork.
- Full chronological taken history with search and category filters.

### 4. ⏰ Smart Medication Reminders & Background Alerts
- Schedule one-time, daily, or recurring medication alarms.
- **Audible Notification & Spoken Reminder:** Plays an alert chime and speaks the reminder in the user's preferred Indian language (*"దయచేసి మీ మందు Telmisartan 40mg వేసుకోండి"*).
- Visual action controls to **Mark Taken** or **Snooze 15 minutes**.
- Server-side background scheduler tracks pending reminders across browser sessions.

### 5. 📁 Medical Document Library
- Securely upload doctor prescriptions, blood test reports, X-rays, scans, and discharge summaries (`PDF`, `JPG`, `PNG`).
- In-browser preview, categorized organization, and instant downloads.

### 6. 🔍 AI-Powered Health Memory Search
- Ask natural conversational questions: *"Naku mundu eppudaina dengue vachinda?"* or *"What medicine did I take today?"*.
- Real-time search across medical history, medications, and document metadata.
- **Zero Hallucination:** Clearly states when no matching records are found; never invents medical history.
- Returns synthesized answer in both readable text and spoken voice audio.

### 7. 👨‍👩‍👧‍👦 Family Health Profiles
- Maintain independent health records for family members (Self, Mother, Father, Spouse, Child, Grandparent).
- Strict database-level isolation: records under one family profile never leak into another.

---

## 🇮🇳 Supported Indian Languages

VoiceCare is localized across interface labels, speech recognition, intent understanding, and text-to-speech feedback in 6 languages:

| Language | Native Script | BCP-47 Code | Speech Recognition | Localized Audio TTS |
|---|---|---|---|---|
| **Telugu** | తెలుగు | `te-IN` | Supported | Supported |
| **Hindi** | हिन्दी | `hi-IN` | Supported | Supported |
| **Tamil** | தமிழ் | `ta-IN` | Supported | Supported |
| **Kannada** | ಕನ್ನಡ | `kn-IN` | Supported | Supported |
| **Malayalam** | മലയാളം | `ml-IN` | Supported | Supported |
| **English** | English | `en-IN` | Supported | Supported |

---

## 🏗️ Architecture & Technology Stack

```
┌────────────────────────────────────────────────────────┐
│                   CLIENT (BROWSER)                     │
│  React 18 • TypeScript • Tailwind CSS • Lucide Icons   │
│  Web Speech API (Recognition + Audio Synthesis)        │
│  Accessibility Engine (Text Scaler, High Contrast)     │
└───────────────────────────▲────────────────────────────┘
                            │ REST API (JSON / Multipart)
┌───────────────────────────▼────────────────────────────┐
│                    NODE.JS / EXPRESS                   │
│  JWT Authentication • Role & Profile Isolation         │
│  Multilingual NLP & Code-Mixed Entity Extractor        │
│  Translation Layer (Local Rule Engine + Pluggable AI)  │
│  Background Reminder Scheduler & Alert Dispatcher      │
└───────────────────────────▲────────────────────────────┘
                            │ Persistent SQL
┌───────────────────────────▼────────────────────────────┐
│                    SQLITE DATABASE                     │
│  Users • Family Profiles • Medical History             │
│  Medications • Reminders • Documents • Audit Logs      │
└────────────────────────────────────────────────────────┘
```

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, Lucide icons.
- **Backend:** Node.js, Express.js REST API, Multer (file handling), JWT, Bcrypt.js.
- **Database:** SQLite (embedded relational database with WAL mode and foreign key integrity).
- **Speech & AI:** Web Speech API + Hybrid Natural Language Parser with 100% offline rule-based fallback and optional external LLM/Bhashini support.

---

## 🐳 Getting Started & Docker Deployment

The application is containerized with Docker and Docker Compose. It requires **no manual `.env` file** and **no paid API keys** to run!

### 1. Launch with Docker Compose
```bash
docker compose up --build
```

### 2. Access the Application
Open your web browser and navigate to:
```
http://localhost:3000
```

### 3. Demo Account Access
A pre-seeded demonstration account is ready for immediate evaluator review:
- **Email:** `demo@voicecare.org`
- **Password:** `demo1234`
*(Or click the one-click "Evaluator Instant Access" button on the sign-in screen).*

---

## 💻 Local Development Setup

To run VoiceCare locally without Docker:

### Prerequisites
- Node.js (v20+ or v22+)
- npm (v9+)

### Installation & Run
```bash
# 1. Clone repository
git clone https://github.com/your-username/voicecare.git
cd voicecare

# 2. Install backend dependencies
cd backend && npm install && cd ..

# 3. Install frontend dependencies & build
cd frontend && npm install && npm run build && cd ..

# 4. Start full-stack server on Port 3000
npm start
```
The application will launch on `http://localhost:3000`.

---

## ⚙️ Environment Configuration & Fallback Mode

Copy `.env.example` to `.env` if you wish to customize port or external AI settings:
```bash
cp .env.example .env
```

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `3000` | Port for application (serves both API & Frontend) |
| `NODE_ENV` | `production` | Node environment |
| `JWT_SECRET` | *(Built-in key)* | Secret key for JWT session tokens |
| `DB_PATH` | `./voicecare.db` | File path for persistent SQLite database |
| `OPENAI_API_KEY` | *(Optional)* | Optional OpenAI API key for cloud LLM translation |
| `BHASHINI_API_KEY` | *(Optional)* | Optional Gov. of India Bhashini translation API key |

> **Offline Fallback Guarantee:** VoiceCare runs 100% locally with zero external network dependencies. If `OPENAI_API_KEY` or `BHASHINI_API_KEY` is not provided, the system seamlessly uses its built-in multilingual lexicon and rule-based parser.

---

## ♿ Universal Accessibility & Design System

- **Color Palette:** Deep teal (`#0F766E`) primary, soft mint (`#CCFBF1`), and clean off-white background for a calm, professional healthcare aesthetic.
- **Visual Impairment Support:**
  - One-click font size scaling: **Normal (16px)**, **Large (19px)**, and **Extra-Large (22px)**.
  - High Contrast mode toggle (`contrast(1.25)`).
  - Light and Dark theme modes.
- **Hearing Accessibility:** Visual real-time wave animation, textual captions for every voice query and spoken response.
- **Motor Accessibility:** 48px+ touch targets, uncluttered mobile-first bottom navigation, zero complicated precision gestures.
- **Language Accessibility:** Mother-tongue interface labels in Telugu, Hindi, Tamil, Kannada, Malayalam, and English.

---

## 🎬 Demonstration Walkthrough (3-Minute Script)

See [DEMO_SCRIPT.md](DEMO_SCRIPT.md) for the complete 3-minute video recording script:
1. **Language Selection:** Switch language to Telugu (తెలుగు) or Hindi (हिन्दी).
2. **Record Medical History:** Speak *"Naku last year dengue fever vachindi. Hospital lo treatment teesukunna."*
3. **Verify Confirmation Card:** Inspect original voice transcript, English translation, extracted condition, and confirm.
4. **Record Medication:** Tap mic and speak *"Today morning 8 ki BP tablet Telmisartan 40mg vesukunna."*
5. **Schedule Reminder:** Speak *"Remind me every morning at 8 AM to take my medicine."*
6. **Trigger Audible Alarm:** Hear pleasant chime and localized spoken voice prompt.
7. **Upload Document:** Upload a lab report or prescription with category tagging.
8. **AI Health Search:** Ask *"Naku mundu eppudaina dengue vachinda?"* and receive a clear spoken audio answer.

---

## 🧪 Automated Verification & Testing

Run the automated test suite covering all 12 core application workflows:
```bash
npm test
```

### Verified Test Suites:
- `✓` Health Check & Local Fallback Mode
- `✓` User Registration & Secure Bcrypt Hashing
- `✓` User Login & JWT Session Management
- `✓` Family Health Profile Partitioning
- `✓` Multilingual NLP Intent & Entity Parser (Telugu, Hindi, English)
- `✓` Voice Confirmation & Clinical Safety Workflow
- `✓` Medical History Timeline & Chronological Ordering
- `✓` Medication Taken Logs & Reason Tracking
- `✓` Smart Reminder Scheduling & Notification Engine
- `✓` Medical Document Storage & Validation
- `✓` AI Health Search & Anti-Hallucination Guardrails
- `✓` Family Profile Data Isolation (Zero Record Leakage)

---

## 📂 Project Deliverables
- [demo_video_16x9.mp4](demo_video_16x9.mp4) - Complete 16:9 presentation demo video with narration and UI walkthrough.
- [scripts/generate_demo_video.py](scripts/generate_demo_video.py) - Script that renders 16:9 frames and generates synchronized audio narration using Pillow & FFmpeg.
- [PITCH_DECK.md](PITCH_DECK.md) - Comprehensive Hackathon Pitch Deck & Strategic Brief.
- [DEMO_SCRIPT.md](DEMO_SCRIPT.md) - Exact 3-minute video demonstration walkthrough.
- [docker-compose.yml](docker-compose.yml) & [Dockerfile](Dockerfile) - Production multi-stage Docker deployment.
- [.env.example](.env.example) - Complete environment configuration template.

---

**VoiceCare** — *Your Health. Your Language. Your Voice.*  
Built with ❤️ for people across India.


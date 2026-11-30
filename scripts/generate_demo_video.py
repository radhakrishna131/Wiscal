#!/usr/bin/env python3
"""
VoiceCare 16:9 Video Demo Generator
Creates a professional 16:9 (1280x720) MP4 video presentation of VoiceCare,
complete with branded graphic slides, UI mockups, and spoken narration.
"""

import os
import subprocess
from PIL import Image, ImageDraw, ImageFont

OUTPUT_DIR = "/storage/emulated/0/wehack/video_frames"
FINAL_VIDEO = "/storage/emulated/0/wehack/demo_video_16x9.mp4"
WIDTH, HEIGHT = 1280, 720

os.makedirs(OUTPUT_DIR, exist_ok=True)

# Colors
BG_DARK = (15, 23, 42)          # Slate 900
TEAL_PRIMARY = (15, 118, 110)    # Deep Teal
TEAL_LIGHT = (204, 251, 241)     # Soft Mint
TEAL_ACCENT = (13, 148, 136)     # Teal 600
WHITE = (255, 255, 255)
TEXT_MUTED = (148, 163, 184)     # Slate 400
CARD_BG = (30, 41, 59)          # Slate 800
CARD_BORDER = (51, 65, 85)       # Slate 700
AMBER = (245, 158, 11)
GREEN = (34, 197, 94)

FONT_PATH_BOLD = "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"
FONT_PATH_REG = "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf"

def get_font(size, bold=False):
    path = FONT_PATH_BOLD if bold else FONT_PATH_REG
    try:
        return ImageFont.truetype(path, size)
    except:
        return ImageFont.load_default()

def draw_header(draw, title, subtitle):
    # Top banner bar
    draw.rectangle([(0, 0), (WIDTH, 75)], fill=(15, 118, 110))
    # Brand mark
    draw.rounded_rectangle([(30, 16), (74, 60)], radius=12, fill=(204, 251, 241))
    draw.text((52, 38), "VC", font=get_font(20, True), fill=(15, 118, 110), anchor="mm")
    draw.text((90, 26), "VoiceCare", font=get_font(22, True), fill=WHITE)
    draw.text((90, 48), "Your Health. Your Language. Your Voice.", font=get_font(12, False), fill=TEAL_LIGHT)
    
    # Scene Title
    draw.text((WIDTH - 40, 38), title, font=get_font(18, True), fill=WHITE, anchor="rm")
    
    # Subtitle banner
    draw.rectangle([(0, 75), (WIDTH, 115)], fill=(30, 41, 59))
    draw.text((40, 95), subtitle, font=get_font(14, False), fill=TEXT_MUTED, anchor="lm")

def create_scene_1():
    # Title & Product Vision
    img = Image.new("RGB", (WIDTH, HEIGHT), color=(11, 15, 25))
    draw = ImageDraw.Draw(img)
    
    # Background accent glow
    draw.ellipse([(WIDTH//2 - 300, HEIGHT//2 - 250), (WIDTH//2 + 300, HEIGHT//2 + 350)], fill=(15, 60, 65))
    draw.rounded_rectangle([(WIDTH//2 - 420, HEIGHT//2 - 220), (WIDTH//2 + 420, HEIGHT//2 + 220)], radius=32, fill=(19, 30, 49), outline=TEAL_PRIMARY, width=3)
    
    # Big Icon
    draw.rounded_rectangle([(WIDTH//2 - 50, HEIGHT//2 - 190), (WIDTH//2 + 50, HEIGHT//2 - 90)], radius=24, fill=TEAL_PRIMARY)
    draw.text((WIDTH//2, HEIGHT//2 - 140), "VC", font=get_font(42, True), fill=WHITE, anchor="mm")
    
    # Big Title
    draw.text((WIDTH//2, HEIGHT//2 - 50), "VoiceCare", font=get_font(52, True), fill=WHITE, anchor="mm")
    draw.text((WIDTH//2, HEIGHT//2 + 10), '"Your Health. Your Language. Your Voice."', font=get_font(24, True), fill=TEAL_LIGHT, anchor="mm")
    draw.text((WIDTH//2, HEIGHT//2 + 65), "AI-Powered Multilingual Voice-First Personal Healthcare Assistant", font=get_font(18, False), fill=TEXT_MUTED, anchor="mm")
    
    # Languages pill
    draw.rounded_rectangle([(WIDTH//2 - 360, HEIGHT//2 + 115), (WIDTH//2 + 360, HEIGHT//2 + 165)], radius=25, fill=(15, 118, 110, 100), outline=TEAL_ACCENT, width=2)
    draw.text((WIDTH//2, HEIGHT//2 + 140), "Telugu  •  Hindi  •  Tamil  •  Kannada  •  Malayalam  •  English", font=get_font(16, True), fill=WHITE, anchor="mm")
    
    path = os.path.join(OUTPUT_DIR, "scene_1.png")
    img.save(path)
    return path, "Welcome to VoiceCare: Your Health, Your Language, Your Voice. An AI-powered, multilingual personal healthcare assistant."

def create_scene_2():
    # Language Selection & Code-Mixing
    img = Image.new("RGB", (WIDTH, HEIGHT), color=BG_DARK)
    draw = ImageDraw.Draw(img)
    draw_header(draw, "1. Multilingual Support", "Step 1: Selecting your native Indian language & code-mixed support")
    
    # Languages grid
    langs = [
        ("Telugu", "తెలుగు", True),
        ("Hindi", "हिन्दी", False),
        ("Tamil", "தமிழ்", False),
        ("Kannada", "ಕನ್ನಡ", False),
        ("Malayalam", "മലയാളം", False),
        ("English", "English", False)
    ]
    
    start_x = 80
    for i, (name, native, active) in enumerate(langs):
        col = i % 3
        row = i // 3
        x = start_x + col * 380
        y = 160 + row * 110
        border_col = TEAL_PRIMARY if active else CARD_BORDER
        fill_col = (15, 118, 110) if active else CARD_BG
        draw.rounded_rectangle([(x, y), (x + 350, y + 85)], radius=20, fill=fill_col, outline=border_col, width=2)
        draw.text((x + 25, y + 30), name, font=get_font(18, True), fill=WHITE)
        draw.text((x + 25, y + 55), native, font=get_font(14, False), fill=TEAL_LIGHT if active else TEXT_MUTED)
        if active:
            draw.text((x + 290, y + 42), "ACTIVE", font=get_font(12, True), fill=WHITE, anchor="mm")

    # Code-mixing box
    box_y = 420
    draw.rounded_rectangle([(80, box_y), (WIDTH - 80, box_y + 240)], radius=24, fill=CARD_BG, outline=CARD_BORDER, width=2)
    draw.text((110, box_y + 35), "Natural Code-Mixed Indian Conversations (Tenglish & Hinglish):", font=get_font(18, True), fill=TEAL_LIGHT)
    
    draw.rounded_rectangle([(110, box_y + 65), (WIDTH - 110, box_y + 130)], radius=16, fill=(15, 23, 42))
    draw.text((130, box_y + 98), 'Telugu + English: "Naku last year dengue fever vachindi. Hospital lo treatment teesukunna."', font=get_font(15, False), fill=WHITE, anchor="lm")
    
    draw.rounded_rectangle([(110, box_y + 150), (WIDTH - 110, box_y + 215)], radius=16, fill=(15, 23, 42))
    draw.text((130, box_y + 183), 'Hindi + English: "Mujhe kal fever tha. Maine morning 8 baje Paracetamol tablet li."', font=get_font(15, False), fill=WHITE, anchor="lm")
    
    path = os.path.join(OUTPUT_DIR, "scene_2.png")
    img.save(path)
    return path, "VoiceCare supports six Indian languages. Users can speak naturally in their mother tongue with code-mixed phrases."

def create_scene_3():
    # Spoken Voice Assistant (Listening & Realtime Waves)
    img = Image.new("RGB", (WIDTH, HEIGHT), color=BG_DARK)
    draw = ImageDraw.Draw(img)
    draw_header(draw, "2. Spoken Voice Interaction", "Step 2: Real-time speech recognition & live waveform feedback")
    
    # Assistant Modal Box
    modal_x1, modal_y1, modal_x2, modal_y2 = 200, 150, WIDTH - 200, HEIGHT - 70
    draw.rounded_rectangle([(modal_x1, modal_y1), (modal_x2, modal_y2)], radius=28, fill=CARD_BG, outline=TEAL_PRIMARY, width=3)
    
    # Active Listening Title
    draw.text((WIDTH//2, modal_y1 + 45), "Listening to your voice...", font=get_font(24, True), fill=TEAL_LIGHT, anchor="mm")
    draw.text((WIDTH//2, modal_y1 + 75), "Telugu (te-IN) • Real-time Speech-to-Text Active", font=get_font(14, False), fill=TEXT_MUTED, anchor="mm")
    
    # Waveform bars
    wave_y = modal_y1 + 140
    bar_heights = [15, 30, 55, 35, 65, 40, 70, 50, 60, 35, 55, 25, 45, 20]
    for idx, h in enumerate(bar_heights):
        bx = WIDTH//2 - 210 + idx * 30
        draw.rounded_rectangle([(bx, wave_y - h//2), (bx + 12, wave_y + h//2)], radius=6, fill=TEAL_ACCENT)
        
    # Transcript Box
    draw.rounded_rectangle([(modal_x1 + 40, modal_y1 + 200), (modal_x2 - 40, modal_y1 + 310)], radius=20, fill=(15, 23, 42), outline=CARD_BORDER, width=2)
    draw.text((modal_x1 + 60, modal_y1 + 230), "Recognized Voice Input:", font=get_font(12, True), fill=TEAL_LIGHT)
    draw.text((modal_x1 + 60, modal_y1 + 270), '"Naku last year dengue fever vachindi. Hospital lo treatment teesukunna."', font=get_font(16, True), fill=WHITE)
    
    # Big mic button
    mic_y = modal_y1 + 390
    draw.ellipse([(WIDTH//2 - 45, mic_y - 45), (WIDTH//2 + 45, mic_y + 45)], fill=(220, 38, 38))
    draw.text((WIDTH//2, mic_y), "MIC", font=get_font(18, True), fill=WHITE, anchor="mm")
    draw.text((WIDTH//2, mic_y + 65), "Tap to Stop / Done Speaking", font=get_font(13, False), fill=TEXT_MUTED, anchor="mm")
    
    path = os.path.join(OUTPUT_DIR, "scene_3.png")
    img.save(path)
    return path, "The prominent microphone captures speech with real-time waveform animation and transcript recognition."

def create_scene_4():
    # Clinical Confirmation Card
    img = Image.new("RGB", (WIDTH, HEIGHT), color=BG_DARK)
    draw = ImageDraw.Draw(img)
    draw_header(draw, "3. Clinical Confirmation Card", "Step 3: Verification of extracted entities & translation before saving")
    
    # Card Container
    cx1, cy1, cx2, cy2 = 180, 140, WIDTH - 180, HEIGHT - 50
    draw.rounded_rectangle([(cx1, cy1), (cx2, cy2)], radius=28, fill=CARD_BG, outline=TEAL_PRIMARY, width=3)
    
    # Card Header
    draw.rounded_rectangle([(cx1 + 30, cy1 + 25), (cx1 + 190, cy1 + 55)], radius=15, fill=(15, 118, 110))
    draw.text((cx1 + 110, cy1 + 40), "Previous Illness", font=get_font(13, True), fill=WHITE, anchor="mm")
    draw.text((cx2 - 40, cy1 + 40), "Detected: TELUGU", font=get_font(12, False), fill=TEXT_MUTED, anchor="rm")
    
    # Transcript Section
    ty = cy1 + 75
    draw.rounded_rectangle([(cx1 + 30, ty), (cx2 - 30, ty + 120)], radius=16, fill=(15, 23, 42))
    draw.text((cx1 + 50, ty + 20), 'Original Voice Transcript:', font=get_font(12, True), fill=TEXT_MUTED)
    draw.text((cx1 + 50, ty + 45), '"Naku last year dengue fever vachindi. Hospital lo treatment teesukunna."', font=get_font(14, True), fill=WHITE)
    draw.text((cx1 + 50, ty + 75), 'English Translation: "I had dengue fever last year. I took treatment in the hospital."', font=get_font(13, False), fill=TEAL_LIGHT)
    
    # Extracted fields table
    ey = ty + 140
    fields = [
        ("Category:", "Previous Illness"),
        ("Condition:", "Dengue Fever"),
        ("Period:", "Previous year (2025) - Approximate"),
        ("Treatment:", "Hospital admission and medical care")
    ]
    for idx, (label, val) in enumerate(fields):
        fy = ey + idx * 35
        draw.text((cx1 + 50, fy), label, font=get_font(14, True), fill=TEXT_MUTED)
        draw.text((cx1 + 220, fy), val, font=get_font(14, True), fill=WHITE)
        draw.line([(cx1 + 40, fy + 25), (cx2 - 40, fy + 25)], fill=(51, 65, 85))
        
    # Question prompt
    draw.rounded_rectangle([(cx1 + 30, cy2 - 120), (cx2 - 30, cy2 - 75)], radius=12, fill=(69, 26, 3), outline=AMBER)
    draw.text((WIDTH//2, cy2 - 98), "Did I understand your information correctly?", font=get_font(14, True), fill=(254, 215, 170), anchor="mm")
    
    # Action Buttons
    btn_y = cy2 - 60
    draw.rounded_rectangle([(cx1 + 30, btn_y), (cx1 + 260, btn_y + 45)], radius=14, fill=TEAL_PRIMARY)
    draw.text((cx1 + 145, btn_y + 22), "Confirm & Save", font=get_font(14, True), fill=WHITE, anchor="mm")
    
    draw.rounded_rectangle([(cx1 + 280, btn_y), (cx1 + 440, btn_y + 45)], radius=14, fill=(51, 65, 85))
    draw.text((cx1 + 360, btn_y + 22), "Edit Details", font=get_font(14, False), fill=WHITE, anchor="mm")
    
    draw.rounded_rectangle([(cx2 - 150, btn_y), (cx2 - 30, btn_y + 45)], radius=14, fill=(51, 65, 85))
    draw.text((cx2 - 90, btn_y + 22), "Cancel", font=get_font(14, False), fill=TEXT_MUTED, anchor="mm")
    
    path = os.path.join(OUTPUT_DIR, "scene_4.png")
    img.save(path)
    return path, "VoiceCare presents extracted entities on a Confirmation Card for user verification before saving to medical history."

def create_scene_5():
    # Medication Tracking
    img = Image.new("RGB", (WIDTH, HEIGHT), color=BG_DARK)
    draw = ImageDraw.Draw(img)
    draw_header(draw, "4. Medication Tracking", "Step 4: Recording medicines taken, dosage, and schedule")
    
    # Spoken Input Banner
    draw.rounded_rectangle([(80, 140), (WIDTH - 80, 210)], radius=20, fill=CARD_BG, outline=CARD_BORDER, width=2)
    draw.text((110, 160), "Voice Utterance Logged:", font=get_font(12, True), fill=TEXT_MUTED)
    draw.text((110, 185), '"Today morning 8 ki BP tablet Telmisartan 40mg vesukunna."', font=get_font(15, True), fill=WHITE)
    
    # Med Cards
    meds = [
        ("Telmisartan 40mg", "Dosage: 1 tablet • 08:00 AM", "Reason: Blood Pressure Maintenance", "Daily • Taken after breakfast"),
        ("Paracetamol 650mg", "Dosage: 1 tablet • 02:00 PM", "Reason: Viral Fever Relief", "As needed • Recorded by voice")
    ]
    
    for i, (name, dose, reason, notes) in enumerate(meds):
        my = 230 + i * 190
        draw.rounded_rectangle([(80, my), (WIDTH - 80, my + 170)], radius=24, fill=CARD_BG, outline=TEAL_PRIMARY if i==0 else CARD_BORDER, width=2)
        # Pill Icon
        draw.rounded_rectangle([(110, my + 25), (170, my + 85)], radius=16, fill=(15, 118, 110))
        draw.text((140, my + 55), "Rx", font=get_font(20, True), fill=WHITE, anchor="mm")
        
        draw.text((190, my + 35), name, font=get_font(20, True), fill=WHITE)
        draw.text((190, my + 65), dose, font=get_font(14, False), fill=TEAL_LIGHT)
        draw.text((190, my + 95), reason, font=get_font(14, False), fill=TEXT_MUTED)
        draw.text((190, my + 125), notes, font=get_font(13, False), fill=TEXT_MUTED)
        
        draw.rounded_rectangle([(WIDTH - 220, my + 35), (WIDTH - 110, my + 75)], radius=12, fill=(22, 101, 52))
        draw.text((WIDTH - 165, my + 55), "LOGGED", font=get_font(12, True), fill=WHITE, anchor="mm")

    # Safety Notice Banner
    draw.rounded_rectangle([(80, HEIGHT - 85), (WIDTH - 80, HEIGHT - 35)], radius=14, fill=(15, 23, 42), outline=CARD_BORDER)
    draw.text((WIDTH//2, HEIGHT - 60), "Clinical Safety Notice: VoiceCare records user-supplied medication logs; it does not prescribe treatment.", font=get_font(12, False), fill=TEXT_MUTED, anchor="mm")
    
    path = os.path.join(OUTPUT_DIR, "scene_5.png")
    img.save(path)
    return path, "Medication records capture the exact medicine name, dosage, and time taken for clear historical tracking."

def create_scene_6():
    # Smart Reminders & Audible Alarm
    img = Image.new("RGB", (WIDTH, HEIGHT), color=BG_DARK)
    draw = ImageDraw.Draw(img)
    draw_header(draw, "5. Smart Voice Reminders", "Step 5: Voice alarms, chime notifications, and mother-tongue speech")
    
    # Active Reminder Notification Banner (Simulating the in-app sticky alert)
    draw.rounded_rectangle([(80, 140), (WIDTH - 80, 240)], radius=24, fill=(180, 83, 9), outline=AMBER, width=2)
    draw.text((110, 165), "MEDICINE DUE NOW (08:00 AM) • Lakshmi Amma", font=get_font(12, True), fill=(254, 243, 199))
    draw.text((110, 195), "Morning BP Tablet (Telmisartan 40mg)", font=get_font(22, True), fill=WHITE)
    draw.text((110, 222), 'Spoken Voice Prompt: "దయచేసి మీ బిపి టాబ్లెట్ Telmisartan 40mg వేసుకోండి."', font=get_font(13, False), fill=(254, 243, 199))
    
    draw.rounded_rectangle([(WIDTH - 300, 170), (WIDTH - 190, 215)], radius=14, fill=(20, 83, 45))
    draw.text((WIDTH - 245, 192), "Mark Taken", font=get_font(13, True), fill=WHITE, anchor="mm")
    draw.rounded_rectangle([(WIDTH - 180, 170), (WIDTH - 100, 215)], radius=14, fill=(69, 26, 3))
    draw.text((WIDTH - 140, 192), "Snooze 15m", font=get_font(13, False), fill=WHITE, anchor="mm")

    # Reminder Schedule Cards
    draw.text((80, 275), "Active Scheduled Reminders:", font=get_font(18, True), fill=WHITE)
    
    reminders = [
        ("08:00 AM", "Morning BP Tablet", "Telmisartan 40mg • Daily", "Daily Alarm Active"),
        ("01:00 PM", "Afternoon Diabetic Care", "Metformin 500mg • Daily after lunch", "Daily Alarm Active"),
        ("08:30 PM", "Night Multivitamin", "Becosules Capsule • Daily after dinner", "Daily Alarm Active")
    ]
    
    for idx, (rtime, rtitle, rmed, rstatus) in enumerate(reminders):
        ry = 310 + idx * 115
        draw.rounded_rectangle([(80, ry), (WIDTH - 80, ry + 95)], radius=20, fill=CARD_BG, outline=CARD_BORDER, width=2)
        
        # Clock box
        draw.rounded_rectangle([(105, ry + 18), (210, ry + 78)], radius=16, fill=(15, 118, 110))
        draw.text((157, ry + 48), rtime, font=get_font(16, True), fill=WHITE, anchor="mm")
        
        draw.text((230, ry + 32), rtitle, font=get_font(17, True), fill=WHITE)
        draw.text((230, ry + 62), rmed, font=get_font(13, False), fill=TEXT_MUTED)
        
        draw.rounded_rectangle([(WIDTH - 250, ry + 30), (WIDTH - 110, ry + 70)], radius=12, fill=(15, 23, 42), outline=CARD_BORDER)
        draw.text((WIDTH - 180, ry + 50), "Test Audio Now", font=get_font(12, True), fill=TEAL_LIGHT, anchor="mm")
        
    path = os.path.join(OUTPUT_DIR, "scene_6.png")
    img.save(path)
    return path, "Smart reminders trigger audible chimes and speak notifications aloud in the user's preferred Indian language."

def create_scene_7():
    # Medical Documents
    img = Image.new("RGB", (WIDTH, HEIGHT), color=BG_DARK)
    draw = ImageDraw.Draw(img)
    draw_header(draw, "6. Medical Document Library", "Step 6: Secure uploads, prescriptions, lab reports, and scan summaries")
    
    docs = [
        ("Apollo Cardio Prescription", "Prescription", "PDF • 240 KB • Uploaded Nov 2026", "Prescribed by Dr. K. Rao for BP follow-up"),
        ("Complete Blood Count (CBC)", "Blood Test Report", "PNG • 1.2 MB • Uploaded Oct 2026", "Platelets: 210,000 / normal recovery"),
        ("Chest X-Ray Digital Scan", "X-Ray / Scan", "JPG • 3.4 MB • Uploaded Sep 2026", "Normal lung fields, clear cardiac silhouette"),
        ("Hospital Discharge Summary", "Discharge Summary", "PDF • 850 KB • Uploaded Sep 2025", "Apollo Hospital dengue recovery discharge summary")
    ]
    
    start_x = 80
    for idx, (title, category, meta, desc) in enumerate(docs):
        col = idx % 2
        row = idx // 2
        x = start_x + col * 570
        y = 150 + row * 240
        draw.rounded_rectangle([(x, y), (x + 540, y + 210)], radius=24, fill=CARD_BG, outline=CARD_BORDER, width=2)
        
        # Category Tag
        draw.rounded_rectangle([(x + 25, y + 20), (x + 180, y + 50)], radius=12, fill=(15, 118, 110))
        draw.text((x + 102, y + 35), category, font=get_font(11, True), fill=WHITE, anchor="mm")
        
        draw.text((x + 25, y + 75), title, font=get_font(18, True), fill=WHITE)
        draw.text((x + 25, y + 105), meta, font=get_font(13, False), fill=TEXT_MUTED)
        draw.text((x + 25, y + 135), desc, font=get_font(13, False), fill=TEAL_LIGHT)
        
        # Preview / Download Buttons
        draw.rounded_rectangle([(x + 25, y + 165), (x + 160, y + 195)], radius=10, fill=(15, 23, 42))
        draw.text((x + 92, y + 180), "View / Preview", font=get_font(12, True), fill=WHITE, anchor="mm")
        
        draw.rounded_rectangle([(x + 180, y + 165), (x + 290, y + 195)], radius=10, fill=(15, 23, 42))
        draw.text((x + 235, y + 180), "Download", font=get_font(12, False), fill=TEXT_MUTED, anchor="mm")
        
    path = os.path.join(OUTPUT_DIR, "scene_7.png")
    img.save(path)
    return path, "Medical documents including prescriptions, blood tests, and scan reports are organized in a secure digital library."

def create_scene_8():
    # AI Health Search (Anti-Hallucination)
    img = Image.new("RGB", (WIDTH, HEIGHT), color=BG_DARK)
    draw = ImageDraw.Draw(img)
    draw_header(draw, "7. AI Health Memory Search", "Step 7: Natural language queries with verified answers & audio feedback")
    
    # Query Search Bar
    draw.rounded_rectangle([(100, 150), (WIDTH - 100, 225)], radius=24, fill=CARD_BG, outline=TEAL_PRIMARY, width=2)
    draw.text((130, 172), "Natural Voice Query:", font=get_font(12, True), fill=TEXT_MUTED)
    draw.text((130, 198), '"Naku mundu eppudaina dengue vachinda?" (Did I ever have dengue before?)', font=get_font(16, True), fill=WHITE)
    
    # Result Card
    ry = 250
    draw.rounded_rectangle([(100, ry), (WIDTH - 100, ry + 390)], radius=28, fill=CARD_BG, outline=TEAL_PRIMARY, width=3)
    
    draw.rounded_rectangle([(130, ry + 25), (320, ry + 60)], radius=15, fill=(22, 101, 52))
    draw.text((225, ry + 42), "VERIFIED RECORD FOUND", font=get_font(12, True), fill=WHITE, anchor="mm")
    
    # Text Answer
    draw.text((130, ry + 85), "VoiceCare AI Response:", font=get_font(14, True), fill=TEXT_MUTED)
    draw.text((130, ry + 120), '"Yes. Your records indicate that you recorded Dengue Fever in 2025.', font=get_font(18, True), fill=WHITE)
    draw.text((130, ry + 155), 'Treatment received: Hospital admission and IV fluids at Apollo Hospital."', font=get_font(18, True), fill=WHITE)
    
    # Spoken Audio feedback banner
    draw.rounded_rectangle([(130, ry + 195), (WIDTH - 130, ry + 265)], radius=18, fill=(15, 23, 42), outline=CARD_BORDER)
    draw.text((150, ry + 215), "Spoken Audio Voice Answer (Telugu):", font=get_font(12, True), fill=TEAL_LIGHT)
    draw.text((150, ry + 242), '"అవును. మీ రికార్డుల ప్రకారం మీరు గతంలో Dengue Fever అనుభవించినట్లు నమోదై ఉంది."', font=get_font(15, True), fill=WHITE)
    
    # Anti-Hallucination Callout
    draw.rounded_rectangle([(130, ry + 290), (WIDTH - 130, ry + 360)], radius=18, fill=(15, 60, 65))
    draw.text((150, ry + 312), "Zero Hallucination Clinical Guardrail:", font=get_font(13, True), fill=TEAL_LIGHT)
    draw.text((150, ry + 338), "Queries search only authenticated user records. If no record exists, VoiceCare explicitly states no record was found.", font=get_font(13, False), fill=WHITE)
    
    path = os.path.join(OUTPUT_DIR, "scene_8.png")
    img.save(path)
    return path, "Users ask questions in natural speech and receive verified answers retrieved from their records, with zero hallucination."

def create_scene_9():
    # Family Profiles & Accessibility
    img = Image.new("RGB", (WIDTH, HEIGHT), color=BG_DARK)
    draw = ImageDraw.Draw(img)
    draw_header(draw, "8. Family Profiles & Universal Accessibility", "Step 8: Partitioned records for loved ones & accessibility for elderly")
    
    # Profiles Split
    p1_x = 80
    draw.rounded_rectangle([(p1_x, 150), (p1_x + 530, 430)], radius=24, fill=CARD_BG, outline=TEAL_PRIMARY, width=2)
    draw.text((p1_x + 30, 180), "Profile: Ramesh Kumar (Self)", font=get_font(20, True), fill=WHITE)
    draw.text((p1_x + 30, 210), "Age: 61 • Blood Group: B+ • Preferred Lang: Telugu", font=get_font(13, False), fill=TEXT_MUTED)
    draw.text((p1_x + 30, 250), "• 1 Medical History Record (Dengue 2025)", font=get_font(14, False), fill=WHITE)
    draw.text((p1_x + 30, 285), "• 1 Active Reminder (Telmisartan 40mg at 08:00 AM)", font=get_font(14, False), fill=WHITE)
    draw.text((p1_x + 30, 320), "• 2 Medical Documents (Prescription, CBC)", font=get_font(14, False), fill=WHITE)
    draw.text((p1_x + 30, 370), "Strict Database-Level Isolation: Profile A never leaks to Profile B.", font=get_font(12, True), fill=TEAL_LIGHT)

    p2_x = 670
    draw.rounded_rectangle([(p2_x, 150), (p2_x + 530, 430)], radius=24, fill=CARD_BG, outline=CARD_BORDER, width=2)
    draw.text((p2_x + 30, 180), "Profile: Lakshmi Amma (Mother)", font=get_font(20, True), fill=WHITE)
    draw.text((p2_x + 30, 210), "Age: 84 • Blood Group: O+ • Preferred Lang: Telugu", font=get_font(13, False), fill=TEXT_MUTED)
    draw.text((p2_x + 30, 250), "• Separate Independent Health Timeline", font=get_font(14, False), fill=WHITE)
    draw.text((p2_x + 30, 285), "• Independent Medication Schedules", font=get_font(14, False), fill=WHITE)
    draw.text((p2_x + 30, 320), "• Caregiver Remote Health Tracking", font=get_font(14, False), fill=WHITE)
    draw.text((p2_x + 30, 370), "Protected Patient Boundaries with Role Access.", font=get_font(12, True), fill=TEXT_MUTED)

    # Accessibility Panel
    ay = 460
    draw.rounded_rectangle([(80, ay), (WIDTH - 80, ay + 210)], radius=24, fill=(15, 23, 42), outline=TEAL_PRIMARY, width=2)
    draw.text((110, ay + 30), "Universal Accessibility Engine:", font=get_font(18, True), fill=TEAL_LIGHT)
    
    items = [
        ("Text Scaling:", "Normal (16px), Large (19px), and Extra-Large (22px) for senior citizens"),
        ("High Contrast:", "High contrast mode with 1.25x filter for low-vision clarity"),
        ("Screen Reader:", "Semantic HTML5, ARIA live regions, and captions for hearing accessibility"),
        ("Motor Ease:", "48px+ large touch targets, bottom bar navigation, zero precision gestures")
    ]
    for i, (title, desc) in enumerate(items):
        iy = ay + 65 + i * 32
        draw.text((110, iy), title, font=get_font(13, True), fill=WHITE)
        draw.text((250, iy), desc, font=get_font(13, False), fill=TEXT_MUTED)
        
    path = os.path.join(OUTPUT_DIR, "scene_9.png")
    img.save(path)
    return path, "Family profiles keep records strictly separated, with large text and high-contrast options for elderly citizens."

def create_scene_10():
    # Conclusion & GitHub Delivery
    img = Image.new("RGB", (WIDTH, HEIGHT), color=(11, 15, 25))
    draw = ImageDraw.Draw(img)
    
    draw.ellipse([(WIDTH//2 - 350, HEIGHT//2 - 250), (WIDTH//2 + 350, HEIGHT//2 + 300)], fill=(15, 60, 65))
    draw.rounded_rectangle([(WIDTH//2 - 450, HEIGHT//2 - 230), (WIDTH//2 + 450, HEIGHT//2 + 230)], radius=32, fill=(19, 30, 49), outline=TEAL_PRIMARY, width=3)
    
    draw.text((WIDTH//2, HEIGHT//2 - 160), "VoiceCare Is Ready for Evaluation", font=get_font(38, True), fill=WHITE, anchor="mm")
    draw.text((WIDTH//2, HEIGHT//2 - 110), '"Your Health. Your Language. Your Voice."', font=get_font(22, True), fill=TEAL_LIGHT, anchor="mm")
    
    # Feature Badges
    badges = [
        "100% Out-of-the-Box (No Paid API Keys Required)",
        "Docker Compose Ready: docker compose up --build",
        "12 / 12 Automated Verification Tests Passing",
        "Full-Stack Monorepo: 6,700+ Lines of Production Code"
    ]
    for i, b in enumerate(badges):
        by = HEIGHT//2 - 50 + i * 42
        draw.rounded_rectangle([(WIDTH//2 - 320, by), (WIDTH//2 + 320, by + 34)], radius=12, fill=CARD_BG, outline=CARD_BORDER)
        draw.text((WIDTH//2, by + 17), b, font=get_font(13, True), fill=WHITE, anchor="mm")
        
    # GitHub URL Box
    draw.rounded_rectangle([(WIDTH//2 - 380, HEIGHT//2 + 135), (WIDTH//2 + 380, HEIGHT//2 + 195)], radius=18, fill=TEAL_PRIMARY)
    draw.text((WIDTH//2, HEIGHT//2 + 152), "Public GitHub Repository:", font=get_font(12, True), fill=TEAL_LIGHT, anchor="mm")
    draw.text((WIDTH//2, HEIGHT//2 + 175), "https://github.com/radhakrishna131/Wiscal", font=get_font(16, True), fill=WHITE, anchor="mm")
    
    path = os.path.join(OUTPUT_DIR, "scene_10.png")
    img.save(path)
    return path, "VoiceCare is complete, tested, and ready for deployment. Check out the complete source code on GitHub. Thank you."

def main():
    print("--- Generating 16:9 Presentation Slides & Audio ---")
    scenes = [
        create_scene_1(),
        create_scene_2(),
        create_scene_3(),
        create_scene_4(),
        create_scene_5(),
        create_scene_6(),
        create_scene_7(),
        create_scene_8(),
        create_scene_9(),
        create_scene_10()
    ]
    
    video_segments = []
    
    for i, (img_path, narration) in enumerate(scenes):
        seg_video = os.path.join(OUTPUT_DIR, f"seg_{i}.mp4")
        print(f"Rendering scene {i+1}/10: {seg_video}...")
        
        # Safe escape narration for ffmpeg filter
        safe_narration = narration.replace("'", "").replace('"', '').replace(":", " -")
        
        # Render scene: image looped + flite speech audio, encoded in 16:9 H.264 MP4
        cmd = [
            "ffmpeg", "-y",
            "-loop", "1", "-r", "24", "-i", img_path,
            "-f", "lavfi", "-i", f"flite=text='{safe_narration}':voice=kal",
            "-c:v", "libx264", "-preset", "ultrafast",
            "-c:a", "aac", "-b:a", "128k", "-ar", "44100",
            "-pix_fmt", "yuv420p",
            "-shortest",
            seg_video
        ]
        res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
        if res.returncode != 0:
            print(f"Error on scene {i+1}:", res.stderr.decode()[:400])
            raise RuntimeError(f"FFmpeg failed on scene {i+1}")
            
        video_segments.append(seg_video)

    # Concat all segments into final 16:9 MP4
    concat_list_file = os.path.join(OUTPUT_DIR, "concat.txt")
    with open(concat_list_file, "w") as f:
        for seg in video_segments:
            f.write(f"file '{seg}'\n")

    print(f"--- Assembling Final 16:9 Video: {FINAL_VIDEO} ---")
    concat_cmd = [
        "ffmpeg", "-y",
        "-f", "concat", "-safe", "0",
        "-i", concat_list_file,
        "-c", "copy",
        FINAL_VIDEO
    ]
    res2 = subprocess.run(concat_cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    if res2.returncode != 0:
        print("Concat error:", res2.stderr.decode()[:400])
        raise RuntimeError("FFmpeg concat failed")

    print(f"✓ SUCCESS! 16:9 Demo Video generated at: {FINAL_VIDEO}")

if __name__ == "__main__":
    main()

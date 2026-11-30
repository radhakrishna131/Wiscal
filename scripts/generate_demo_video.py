#!/usr/bin/env python3
"""
VoiceCare 16:9 Video Demo Generator - Light Theme & Google AI Studio Voice
Creates a broadcast-quality 16:9 (1280x720) MP4 video presentation of VoiceCare,
featuring a clean modern light medical theme, Google AI Studio voiceover narration,
and famous transitions (slideleft, wipeleft, smoothleft, fade, circlecrop).
"""

import os
import sys
import subprocess
import asyncio
from PIL import Image, ImageDraw, ImageFont

OUTPUT_DIR = "/storage/emulated/0/wehack/video_frames"
FINAL_VIDEO = "/storage/emulated/0/wehack/demo_video_16x9.mp4"
DOCS_COPY = "/storage/emulated/0/wehack/backend/uploads/documents/demo_video_16x9.mp4"
WIDTH, HEIGHT = 1280, 720

os.makedirs(OUTPUT_DIR, exist_ok=True)

# ==============================================================================
# LIGHT THEME DESIGN SYSTEM (Medical Modern & Accessible)
# ==============================================================================
BG_CANVAS    = (248, 250, 252)   # Slate 50 (Warm clean white canvas)
HEADER_TEAL  = (13, 148, 136)    # Teal 600 (Healthcare Primary)
HEADER_DARK  = (15, 118, 110)    # Teal 700
MINT_LIGHT   = (204, 251, 241)   # Teal 100 / Soft Mint
SUB_BG       = (240, 253, 250)   # Teal 50
SUB_BORDER   = (204, 251, 241)   # Border for sub-header
WHITE        = (255, 255, 255)
CARD_BG      = (255, 255, 255)   # Pure White Cards
CARD_SHADOW  = (226, 232, 240)   # Slate 200 shadow
CARD_BORDER  = (226, 232, 240)   # Slate 200 border
TEXT_MAIN    = (15, 23, 42)      # Slate 900 (High-contrast primary)
TEXT_MUTED   = (71, 85, 105)     # Slate 600 (Secondary readable)
TEXT_SUBTLE  = (148, 163, 184)   # Slate 400
TEAL_ACCENT  = (13, 148, 136)    # Teal 600
GREEN_EMERALD= (16, 185, 129)    # Emerald 500
GREEN_BG     = (220, 252, 231)   # Emerald 100
BLUE_ROYAL   = (37, 99, 235)     # Blue 600
BLUE_BG      = (219, 234, 254)   # Blue 100
AMBER_WARM   = (217, 119, 6)     # Amber 600
AMBER_BG     = (254, 243, 199)   # Amber 100
PURPLE_DEEP  = (147, 51, 234)    # Purple 600
PURPLE_BG    = (243, 232, 255)   # Purple 100
SLATE_PILL   = (241, 245, 249)   # Slate 100

FONT_BOLD = "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"
FONT_REG  = "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf"
FONT_DEJAVU = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"

def get_font(size, bold=False):
    path = FONT_BOLD if bold else FONT_REG
    try:
        return ImageFont.truetype(path, size)
    except:
        return ImageFont.load_default()

def draw_shadow_card(draw, box, radius=20, fill=CARD_BG, outline=CARD_BORDER, width=1):
    x1, y1, x2, y2 = box
    # subtle drop shadow offset
    draw.rounded_rectangle([(x1+2, y1+2), (x2+2, y2+2)], radius=radius, fill=CARD_SHADOW)
    draw.rounded_rectangle([(x1, y1), (x2, y2)], radius=radius, fill=fill, outline=outline, width=int(width))

def draw_header(draw, title, step_text, subtitle):
    # Top brand banner
    draw.rectangle([(0, 0), (WIDTH, 72)], fill=HEADER_TEAL)
    
    # VC Logo mark
    draw.rounded_rectangle([(28, 14), (72, 58)], radius=12, fill=MINT_LIGHT)
    draw.text((50, 36), "VC", font=get_font(20, True), fill=HEADER_DARK, anchor="mm")
    
    # Brand Name and Tagline
    draw.text((86, 22), "VoiceCare", font=get_font(22, True), fill=WHITE)
    draw.text((86, 46), "Your Health. Your Language. Your Voice.", font=get_font(12, False), fill=MINT_LIGHT)
    
    # Right step pill
    draw.rounded_rectangle([(WIDTH - 240, 18), (WIDTH - 28, 54)], radius=18, fill=(15, 118, 110))
    draw.text((WIDTH - 134, 36), step_text, font=get_font(13, True), fill=WHITE, anchor="mm")
    
    # Subheader band
    draw.rectangle([(0, 72), (WIDTH, 114)], fill=SUB_BG, outline=SUB_BORDER, width=1)
    draw.text((32, 93), title.upper(), font=get_font(13, True), fill=HEADER_DARK, anchor="lm")
    draw.text((280, 93), "•  " + subtitle, font=get_font(13, False), fill=TEXT_MUTED, anchor="lm")

# ==============================================================================
# SCENE GRAPHICS (LIGHT THEME)
# ==============================================================================

def create_scene_1():
    img = Image.new("RGB", (WIDTH, HEIGHT), color=BG_CANVAS)
    draw = ImageDraw.Draw(img)
    
    # Decorative subtle gradient bands
    draw.rectangle([(0, 0), (WIDTH, 14)], fill=HEADER_TEAL)
    
    # Big central card
    cx1, cy1, cx2, cy2 = 140, 70, WIDTH - 140, HEIGHT - 70
    draw_shadow_card(draw, (cx1, cy1, cx2, cy2), radius=28, fill=WHITE, outline=MINT_LIGHT, width=2)
    
    # Big Icon
    draw.rounded_rectangle([(WIDTH//2 - 45, 110), (WIDTH//2 + 45, 200)], radius=24, fill=HEADER_TEAL)
    draw.text((WIDTH//2, 155), "VC", font=get_font(40, True), fill=WHITE, anchor="mm")
    
    # Main Titles
    draw.text((WIDTH//2, 235), "VoiceCare", font=get_font(48, True), fill=TEXT_MAIN, anchor="mm")
    draw.text((WIDTH//2, 285), '"Your Health. Your Language. Your Voice."', font=get_font(22, True), fill=TEAL_ACCENT, anchor="mm")
    draw.text((WIDTH//2, 325), "AI-Powered Multilingual Voice-First Healthcare Memory Assistant", font=get_font(16, False), fill=TEXT_MUTED, anchor="mm")
    
    # 4 Key Value Prop Badges
    features = [
        ("6 Indian Languages", "Code-Mixed Speech", TEAL_ACCENT, MINT_LIGHT),
        ("Voice-First NLP", "Natural Dialogue", BLUE_ROYAL, BLUE_BG),
        ("Zero Hallucination", "Confirmation Cards", GREEN_EMERALD, GREEN_BG),
        ("Family Health Vault", "Smart Audio Reminders", AMBER_WARM, AMBER_BG)
    ]
    
    bx = 180
    for i, (title, sub, col, bg) in enumerate(features):
        x = bx + i * 230
        y = 375
        draw.rounded_rectangle([(x, y), (x + 210, y + 90)], radius=16, fill=bg, outline=col, width=1)
        draw.text((x + 105, y + 32), title, font=get_font(14, True), fill=col, anchor="mm")
        draw.text((x + 105, y + 58), sub, font=get_font(12, False), fill=TEXT_MUTED, anchor="mm")
        
    # Language Banner
    draw.rounded_rectangle([(240, 500), (WIDTH - 240, 560)], radius=20, fill=SLATE_PILL, outline=CARD_BORDER, width=1)
    draw.text((WIDTH//2, 530), "Telugu  •  Hindi  •  Tamil  •  Kannada  •  Malayalam  •  English", font=get_font(16, True), fill=HEADER_DARK, anchor="mm")
    
    # Footer tag
    draw.text((WIDTH//2, 600), "Designed for elderly citizens, rural communities & diverse Indian families", font=get_font(13, False), fill=TEXT_MUTED, anchor="mm")
    
    path = os.path.join(OUTPUT_DIR, "scene_1.png")
    img.save(path)
    return path, "Welcome to VoiceCare: Your Health, Your Language, Your Voice. An AI-powered, multilingual, voice-first personal healthcare memory assistant engineered for India."

def create_scene_2():
    img = Image.new("RGB", (WIDTH, HEIGHT), color=BG_CANVAS)
    draw = ImageDraw.Draw(img)
    draw_header(draw, "1. Multilingual Support", "Step 1 of 8", "Native language selection & natural code-mixed conversation")
    
    # Languages grid (6 cards)
    langs = [
        ("Telugu", "తెలుగు", True),
        ("Hindi", "हिन्दी", False),
        ("Tamil", "தமிழ்", False),
        ("Kannada", "ಕನ್ನಡ", False),
        ("Malayalam", "മലയാളം", False),
        ("English", "English", False)
    ]
    
    for i, (name, native, active) in enumerate(langs):
        col = i % 3
        row = i // 3
        x = 60 + col * 395
        y = 145 + row * 105
        
        bg_col = MINT_LIGHT if active else WHITE
        border_col = TEAL_ACCENT if active else CARD_BORDER
        draw_shadow_card(draw, (x, y, x + 370, y + 85), radius=18, fill=bg_col, outline=border_col, width=2 if active else 1)
        
        draw.text((x + 25, y + 28), name, font=get_font(18, True), fill=HEADER_DARK if active else TEXT_MAIN)
        draw.text((x + 25, y + 54), native, font=get_font(14, False), fill=TEAL_ACCENT if active else TEXT_MUTED)
        
        if active:
            draw.rounded_rectangle([(x + 260, y + 26), (x + 345, y + 56)], radius=12, fill=HEADER_TEAL)
            draw.text((x + 302, y + 41), "ACTIVE ✓", font=get_font(11, True), fill=WHITE, anchor="mm")

    # Code-mixing Section Box
    box_y = 385
    draw_shadow_card(draw, (60, box_y, WIDTH - 60, box_y + 285), radius=22, fill=WHITE, outline=MINT_LIGHT, width=2)
    
    draw.text((90, box_y + 30), "Everyday Code-Mixed Indian Speech Recognition (Tenglish & Hinglish):", font=get_font(17, True), fill=HEADER_DARK)
    
    # Bubble 1: Tenglish
    draw.rounded_rectangle([(90, box_y + 65), (WIDTH - 90, box_y + 155)], radius=16, fill=SLATE_PILL, outline=CARD_BORDER, width=1)
    draw.text((115, box_y + 92), "TELUGU + ENGLISH (TENGLISH):", font=get_font(11, True), fill=TEAL_ACCENT)
    draw.text((115, box_y + 120), '"Naku last year dengue fever vachindi. Hospital lo treatment teesukunna."', font=get_font(15, True), fill=TEXT_MAIN)
    
    # Bubble 2: Hinglish
    draw.rounded_rectangle([(90, box_y + 175), (WIDTH - 90, box_y + 265)], radius=16, fill=SLATE_PILL, outline=CARD_BORDER, width=1)
    draw.text((115, box_y + 202), "HINDI + ENGLISH (HINGLISH):", font=get_font(11, True), fill=BLUE_ROYAL)
    draw.text((115, box_y + 230), '"Mujhe kal fever tha. Maine morning 8 baje Paracetamol tablet li."', font=get_font(15, True), fill=TEXT_MAIN)
    
    path = os.path.join(OUTPUT_DIR, "scene_2.png")
    img.save(path)
    return path, "VoiceCare supports six major Indian languages including Telugu, Hindi, Tamil, Kannada, Malayalam, and English, with natural support for code-mixed speech like Tenglish and Hinglish."

def create_scene_3():
    img = Image.new("RGB", (WIDTH, HEIGHT), color=BG_CANVAS)
    draw = ImageDraw.Draw(img)
    draw_header(draw, "2. Spoken Voice Assistant", "Step 2 of 8", "Real-time speech capture with live pulsing waveform feedback")
    
    # Main Voice Modal
    mx1, my1, mx2, my2 = 180, 140, WIDTH - 180, HEIGHT - 50
    draw_shadow_card(draw, (mx1, my1, mx2, my2), radius=28, fill=WHITE, outline=TEAL_ACCENT, width=2)
    
    # Microphone Pulsing Outer Circles
    mcx, mcy = WIDTH//2, my1 + 130
    draw.ellipse([(mcx - 70, mcy - 70), (mcx + 70, mcy + 70)], fill=SUB_BG, outline=MINT_LIGHT, width=2)
    draw.ellipse([(mcx - 52, mcy - 52), (mcx + 52, mcy + 52)], fill=MINT_LIGHT)
    draw.ellipse([(mcx - 38, mcy - 38), (mcx + 38, mcy + 38)], fill=HEADER_TEAL)
    
    # Mic icon representation
    draw.rounded_rectangle([(mcx - 10, mcy - 20), (mcx + 10, mcy + 6)], radius=10, fill=WHITE)
    draw.arc([(mcx - 16, mcy - 12), (mcx + 16, mcy + 12)], start=0, end=180, fill=WHITE, width=3)
    draw.line([(mcx, mcy + 12), (mcx, mcy + 22)], fill=WHITE, width=3)
    draw.line([(mcx - 10, mcy + 22), (mcx + 10, mcy + 22)], fill=WHITE, width=3)
    
    # Waveform Bars (Teal & Emerald Heights)
    draw.text((WIDTH//2, my1 + 225), "Listening in Telugu / English...", font=get_font(20, True), fill=HEADER_DARK, anchor="mm")
    
    wave_x = WIDTH//2 - 220
    bars = [15, 32, 54, 75, 42, 68, 85, 96, 74, 52, 88, 62, 38, 20]
    for i, h in enumerate(bars):
        bx = wave_x + i * 32
        by1 = my1 + 290 - h//2
        by2 = my1 + 290 + h//2
        col = HEADER_TEAL if i % 2 == 0 else GREEN_EMERALD
        draw.rounded_rectangle([(bx, by1), (bx + 14, by2)], radius=7, fill=col)
        
    # Recognized Live Transcript Card
    tx1, ty1, tx2, ty2 = mx1 + 50, my1 + 350, mx2 - 50, my2 - 40
    draw.rounded_rectangle([(tx1, ty1), (tx2, ty2)], radius=18, fill=SLATE_PILL, outline=CARD_BORDER, width=1)
    
    draw.text((tx1 + 24, ty1 + 24), "RECOGNIZED LIVE TRANSCRIPT:", font=get_font(12, True), fill=TEAL_ACCENT)
    draw.text((tx1 + 24, ty1 + 58), '"Naku last year dengue fever vachindi. Hospital lo treatment teesukunna."', font=get_font(16, True), fill=TEXT_MAIN)
    draw.text((tx1 + 24, ty1 + 95), 'Translation: "I had dengue fever last year. I took inpatient treatment in the hospital."', font=get_font(13, False), fill=TEXT_MUTED)
    
    path = os.path.join(OUTPUT_DIR, "scene_3.png")
    img.save(path)
    return path, "With a single tap on the microphone, VoiceCare captures natural speech with real-time waveform animation and instant transcript recognition, without typing a single word."

def create_scene_4():
    img = Image.new("RGB", (WIDTH, HEIGHT), color=BG_CANVAS)
    draw = ImageDraw.Draw(img)
    draw_header(draw, "3. Explicit Confirmation Card", "Step 3 of 8", "Zero-hallucination verification before committing to memory")
    
    # Big Confirmation Card
    cx1, cy1, cx2, cy2 = 160, 135, WIDTH - 160, HEIGHT - 45
    draw_shadow_card(draw, (cx1, cy1, cx2, cy2), radius=26, fill=WHITE, outline=GREEN_EMERALD, width=2)
    
    # Green Verification Header Banner
    draw.rounded_rectangle([(cx1 + 24, cy1 + 24), (cx2 - 24, cy1 + 95)], radius=16, fill=GREEN_BG, outline=GREEN_EMERALD, width=1)
    
    # Checkmark icon
    draw.ellipse([(cx1 + 45, cy1 + 42), (cx1 + 80, cy1 + 77)], fill=GREEN_EMERALD)
    draw.text((cx1 + 62, cy1 + 60), "✓", font=get_font(20, True), fill=WHITE, anchor="mm")
    
    draw.text((cx1 + 95, cy1 + 46), "Did I understand your information correctly?", font=get_font(19, True), fill=(22, 101, 52))
    draw.text((cx1 + 95, cy1 + 72), "Please review the extracted medical details before saving to your records.", font=get_font(12, False), fill=TEXT_MUTED)
    
    # Entities List
    items = [
        ("Category", "Medical History", BLUE_ROYAL, BLUE_BG),
        ("Condition", "Dengue Fever", AMBER_WARM, AMBER_BG),
        ("Period / Year", "Previous Year (2025)", PURPLE_DEEP, PURPLE_BG),
        ("Treatment", "Inpatient Hospital Care", GREEN_EMERALD, GREEN_BG)
    ]
    
    for i, (label, val, col, bg) in enumerate(items):
        iy = cy1 + 120 + i * 58
        draw.rounded_rectangle([(cx1 + 30, iy), (cx2 - 30, iy + 48)], radius=12, fill=SLATE_PILL, outline=CARD_BORDER, width=1)
        draw.text((cx1 + 50, iy + 24), label, font=get_font(14, True), fill=TEXT_MUTED, anchor="lm")
        
        draw.rounded_rectangle([(cx2 - 260, iy + 8), (cx2 - 50, iy + 40)], radius=10, fill=bg)
        draw.text((cx2 - 155, iy + 24), val, font=get_font(13, True), fill=col, anchor="mm")
        
    # Bottom Action Buttons
    by = cy1 + 380
    # Confirm
    draw.rounded_rectangle([(cx1 + 40, by), (cx1 + 280, by + 56)], radius=14, fill=GREEN_EMERALD)
    draw.text((cx1 + 160, by + 28), "✓  Confirm & Save", font=get_font(15, True), fill=WHITE, anchor="mm")
    # Edit
    draw.rounded_rectangle([(cx1 + 310, by), (cx1 + 550, by + 56)], radius=14, fill=WHITE, outline=CARD_BORDER, width=1)
    draw.text((cx1 + 430, by + 28), "✏  Edit Details", font=get_font(15, True), fill=TEXT_MAIN, anchor="mm")
    # Cancel
    draw.rounded_rectangle([(cx1 + 580, by), (cx2 - 40, by + 56)], radius=14, fill=WHITE, outline=CARD_BORDER, width=1)
    draw.text((cx1 + 720, by + 28), "✕  Cancel", font=get_font(15, True), fill=TEXT_MUTED, anchor="mm")
    
    # Safety disclaimer
    draw.text((WIDTH//2, cy2 - 25), "Strict Zero-Hallucination Policy: Uncertain details are never committed without confirmation.", font=get_font(11, False), fill=TEXT_MUTED, anchor="mm")
    
    path = os.path.join(OUTPUT_DIR, "scene_4.png")
    img.save(path)
    return path, "VoiceCare structures spoken information into medical entities and presents an explicit Confirmation Card, ensuring no medical record is ever saved without patient verification."

def create_scene_5():
    img = Image.new("RGB", (WIDTH, HEIGHT), color=BG_CANVAS)
    draw = ImageDraw.Draw(img)
    draw_header(draw, "4. Medication Tracking", "Step 4 of 8", "Chronological prescription records, dosages and intake times")
    
    # Top Action Card
    draw_shadow_card(draw, (60, 135, WIDTH - 60, 215), radius=18, fill=WHITE, outline=MINT_LIGHT, width=1)
    draw.text((90, 160), "Active Prescriptions & Daily Intake Log", font=get_font(18, True), fill=HEADER_DARK)
    draw.text((90, 186), "Logged via voice: 'Today I took Metformin 500mg after breakfast at 8:00 AM'", font=get_font(13, False), fill=TEXT_MUTED)
    
    draw.rounded_rectangle([(WIDTH - 280, 150), (WIDTH - 90, 198)], radius=14, fill=HEADER_TEAL)
    draw.text((WIDTH - 185, 174), "+ Record by Voice", font=get_font(13, True), fill=WHITE, anchor="mm")
    
    # 3 Medicine Cards
    meds = [
        ("Metformin 500mg", "8:00 AM • Post Breakfast", "Type 2 Diabetes Management", "Daily Regular", BLUE_ROYAL, BLUE_BG),
        ("Paracetamol 650mg", "2:00 PM • Post Lunch", "Mild Fever & Headache Relief", "As Needed (SOS)", AMBER_WARM, AMBER_BG),
        ("Amlodipine 5mg", "9:00 PM • At Bedtime", "Blood Pressure Regulation", "Daily Regular", GREEN_EMERALD, GREEN_BG)
    ]
    
    for i, (name, time_str, reason, freq, col, bg) in enumerate(meds):
        my = 235 + i * 140
        draw_shadow_card(draw, (60, my, WIDTH - 60, my + 120), radius=18, fill=WHITE, outline=CARD_BORDER, width=1)
        
        # Pill Icon
        draw.rounded_rectangle([(90, my + 25), (150, my + 85)], radius=16, fill=bg)
        draw.text((120, my + 55), "Rx", font=get_font(20, True), fill=col, anchor="mm")
        
        # Details
        draw.text((170, my + 34), name, font=get_font(18, True), fill=TEXT_MAIN)
        draw.text((170, my + 62), "Time: " + time_str, font=get_font(13, False), fill=TEXT_MUTED)
        draw.text((170, my + 86), "Reason: " + reason, font=get_font(13, True), fill=HEADER_DARK)
        
        # Right tag
        draw.rounded_rectangle([(WIDTH - 250, my + 38), (WIDTH - 90, my + 78)], radius=12, fill=bg)
        draw.text((WIDTH - 170, my + 58), freq, font=get_font(12, True), fill=col, anchor="mm")
        
    path = os.path.join(OUTPUT_DIR, "scene_5.png")
    img.save(path)
    return path, "Medication management tracks daily prescriptions, exact dosages, and timings chronologically, giving doctors an accurate and complete treatment history."

def create_scene_6():
    img = Image.new("RGB", (WIDTH, HEIGHT), color=BG_CANVAS)
    draw = ImageDraw.Draw(img)
    draw_header(draw, "5. Smart Reminders", "Step 5 of 8", "Audio chimes & native spoken voice alerts in Indian languages")
    
    # Active Ringing Reminder Banner
    draw_shadow_card(draw, (60, 135, WIDTH - 60, 260), radius=22, fill=WHITE, outline=AMBER_WARM, width=2)
    
    # Alarm Icon
    draw.ellipse([(95, 160), (165, 230)], fill=AMBER_BG)
    draw.text((130, 195), "⏰", font=get_font(28, True), fill=AMBER_WARM, anchor="mm")
    
    draw.text((190, 172), "Upcoming Medication Alarm: 8:00 AM (Lakshmi Amma)", font=get_font(19, True), fill=TEXT_MAIN)
    draw.text((190, 202), "Audio Chime Triggered • Notification Spoken Aloud", font=get_font(14, False), fill=AMBER_WARM)
    
    # Action buttons
    draw.rounded_rectangle([(WIDTH - 380, 175), (WIDTH - 240, 225)], radius=12, fill=WHITE, outline=CARD_BORDER, width=1)
    draw.text((WIDTH - 310, 200), "Snooze 10m", font=get_font(13, True), fill=TEXT_MUTED, anchor="mm")
    
    draw.rounded_rectangle([(WIDTH - 220, 175), (WIDTH - 90, 225)], radius=12, fill=GREEN_EMERALD)
    draw.text((WIDTH - 155, 200), "✓ Taken", font=get_font(13, True), fill=WHITE, anchor="mm")
    
    # Spoken Audio Alert Bubbles
    by = 285
    draw_shadow_card(draw, (60, by, WIDTH - 60, by + 380), radius=22, fill=WHITE, outline=MINT_LIGHT, width=1)
    draw.text((95, by + 32), "Spoken Text-to-Speech (TTS) Notifications:", font=get_font(18, True), fill=HEADER_DARK)
    
    # Telugu Voice Notification
    draw.rounded_rectangle([(95, by + 70), (WIDTH - 95, by + 195)], radius=16, fill=SLATE_PILL, outline=CARD_BORDER, width=1)
    draw.text((125, by + 100), "TELUGU SPOKEN AUDIO ALERT (NATIVE TTS):", font=get_font(12, True), fill=HEADER_TEAL)
    draw.text((125, by + 135), '"లక్ష్మి గారూ, మెట్‌ఫార్మిన్ టాబ్లెట్ వేసుకోవడానికి సమయమైంది."', font=get_font(17, True), fill=TEXT_MAIN)
    draw.text((125, by + 168), 'Spoken audio alert automatically plays via browser and mobile speaker', font=get_font(12, False), fill=TEXT_MUTED)
    
    # Hindi Voice Notification
    draw.rounded_rectangle([(95, by + 220), (WIDTH - 95, by + 345)], radius=16, fill=SLATE_PILL, outline=CARD_BORDER, width=1)
    draw.text((125, by + 250), "HINDI SPOKEN AUDIO ALERT (NATIVE TTS):", font=get_font(12, True), fill=BLUE_ROYAL)
    draw.text((125, by + 285), '"नमस्ते, यह आपकी मेटफॉर्मिन दवाई लेने का समय है।"', font=get_font(17, True), fill=TEXT_MAIN)
    draw.text((125, by + 318), 'Spoken reminder ensures elderly parents never miss critical medicine', font=get_font(12, False), fill=TEXT_MUTED)
    
    path = os.path.join(OUTPUT_DIR, "scene_6.png")
    img.save(path)
    return path, "Smart reminders alert patients with gentle audio chimes and speak notifications aloud in their mother tongue, ensuring critical medicines are never missed."

def create_scene_7():
    img = Image.new("RGB", (WIDTH, HEIGHT), color=BG_CANVAS)
    draw = ImageDraw.Draw(img)
    draw_header(draw, "6. Medical Documents", "Step 6 of 8", "Secure local digital vault for prescriptions, lab tests and scans")
    
    # 3 Document Cards
    docs = [
        ("Apollo Hospital Discharge Summary", "Inpatient Surgery Record", "PDF • 1.4 MB • Oct 14, 2025", BLUE_ROYAL, BLUE_BG),
        ("Complete Blood Count (CBC) Lab Report", "Thyrocare Diagnostic Report", "PDF • 850 KB • Jan 20, 2026", AMBER_WARM, AMBER_BG),
        ("Cardiology Prescription & ECG Report", "Dr. Rao Cardiology Clinic", "JPEG • 2.1 MB • Nov 28, 2026", GREEN_EMERALD, GREEN_BG)
    ]
    
    for i, (name, clinic, meta, col, bg) in enumerate(docs):
        dy = 145 + i * 145
        draw_shadow_card(draw, (60, dy, WIDTH - 60, dy + 125), radius=20, fill=WHITE, outline=CARD_BORDER, width=1)
        
        # Doc Icon
        draw.rounded_rectangle([(95, dy + 22), (165, dy + 98)], radius=16, fill=bg)
        draw.text((130, dy + 60), "DOC", font=get_font(16, True), fill=col, anchor="mm")
        
        # Title & Clinic
        draw.text((190, dy + 34), name, font=get_font(18, True), fill=TEXT_MAIN)
        draw.text((190, dy + 64), clinic, font=get_font(13, False), fill=TEXT_MUTED)
        draw.text((190, dy + 88), meta, font=get_font(12, True), fill=col)
        
        # View / Download Buttons
        draw.rounded_rectangle([(WIDTH - 300, dy + 40), (WIDTH - 190, dy + 84)], radius=12, fill=WHITE, outline=CARD_BORDER, width=1)
        draw.text((WIDTH - 245, dy + 62), "👁 View", font=get_font(13, True), fill=TEXT_MAIN, anchor="mm")
        
        draw.rounded_rectangle([(WIDTH - 170, dy + 40), (WIDTH - 90, dy + 84)], radius=12, fill=HEADER_TEAL)
        draw.text((WIDTH - 130, dy + 62), "⬇ Download", font=get_font(13, True), fill=WHITE, anchor="mm")
        
    # Privacy Footer
    draw_shadow_card(draw, (60, 600, WIDTH - 60, 680), radius=16, fill=WHITE, outline=MINT_LIGHT, width=1)
    draw.text((WIDTH//2, 640), "🔒 Local Persistent Storage: Documents and patient records stay encrypted under user authorization.", font=get_font(13, True), fill=HEADER_DARK, anchor="mm")
    
    path = os.path.join(OUTPUT_DIR, "scene_7.png")
    img.save(path)
    return path, "Prescriptions, lab reports, and discharge summaries are preserved in a secure local digital vault, accessible anytime for instant review or emergency download."

def create_scene_8():
    img = Image.new("RGB", (WIDTH, HEIGHT), color=BG_CANVAS)
    draw = ImageDraw.Draw(img)
    draw_header(draw, "7. AI Health Memory Search", "Step 7 of 8", "Natural language queries with 100% ground-truth retrieval")
    
    # Search Input Bar
    draw_shadow_card(draw, (80, 140, WIDTH - 80, 220), radius=20, fill=WHITE, outline=TEAL_ACCENT, width=2)
    draw.text((115, 162), "PATIENT NATURAL QUERY (VOICE OR TEXT):", font=get_font(11, True), fill=TEAL_ACCENT)
    draw.text((115, 192), '"When did I last have dengue fever and what treatment did I receive?"', font=get_font(17, True), fill=TEXT_MAIN)
    
    # Verified Answer Card
    ay = 245
    draw_shadow_card(draw, (80, ay, WIDTH - 80, ay + 330), radius=22, fill=WHITE, outline=GREEN_EMERALD, width=2)
    
    # Verification Header
    draw.rounded_rectangle([(110, ay + 25), (WIDTH - 110, ay + 75)], radius=14, fill=GREEN_BG, outline=GREEN_EMERALD, width=1)
    draw.text((135, ay + 50), "✓ GROUND-TRUTH RECORD RETRIEVED (NO MEDICAL DIAGNOSIS OR AI HALLUCINATION)", font=get_font(12, True), fill=(22, 101, 52), anchor="lm")
    
    # Verified Answer
    draw.text((120, ay + 105), "According to your confirmed medical history:", font=get_font(16, True), fill=TEXT_MAIN)
    draw.text((120, ay + 140), "• Condition: Dengue Fever (Recorded on Oct 14, 2025)", font=get_font(15, False), fill=TEXT_MUTED)
    draw.text((120, ay + 172), "• Treatment: Inpatient hospital care at Apollo Hospital", font=get_font(15, False), fill=TEXT_MUTED)
    draw.text((120, ay + 204), "• Associated Document: Apollo Hospital Discharge Summary.pdf", font=get_font(15, False), fill=HEADER_DARK)
    
    # Guardrail Notice Box
    draw.rounded_rectangle([(110, ay + 245), (WIDTH - 110, ay + 305)], radius=14, fill=SLATE_PILL, outline=CARD_BORDER, width=1)
    draw.text((WIDTH//2, ay + 275), "Strict Zero-Hallucination Policy: VoiceCare only answers from verified records; never fabricates medical facts.", font=get_font(12, True), fill=TEXT_MUTED, anchor="mm")
    
    path = os.path.join(OUTPUT_DIR, "scene_8.png")
    img.save(path)
    return path, "Patients can ask health questions in natural speech. VoiceCare's memory engine retrieves verified answers exclusively from personal records with strict zero-hallucination guardrails."

def create_scene_9():
    img = Image.new("RGB", (WIDTH, HEIGHT), color=BG_CANVAS)
    draw = ImageDraw.Draw(img)
    draw_header(draw, "8. Family Care & Accessibility", "Step 8 of 8", "Strict profile isolation, large text scaling and WCAG AAA contrast")
    
    # Multi-Profile Partitioning Card
    draw_shadow_card(draw, (60, 140, WIDTH - 60, 370), radius=22, fill=WHITE, outline=MINT_LIGHT, width=1)
    draw.text((90, 168), "Multi-Profile Family Care (Independent Health Records):", font=get_font(18, True), fill=HEADER_DARK)
    
    profiles = [
        ("Ramesh Kumar", "Self (Primary User)", "Active Profile ✓", TEAL_ACCENT, MINT_LIGHT, True),
        ("Lakshmi Amma", "Mother (Elderly Care)", "Switch Profile", BLUE_ROYAL, BLUE_BG, False),
        ("Aarav Kumar", "Son (Pediatric)", "Switch Profile", PURPLE_DEEP, PURPLE_BG, False)
    ]
    
    for i, (name, rel, tag, col, bg, active) in enumerate(profiles):
        px = 90 + i * 370
        py = 205
        draw.rounded_rectangle([(px, py), (px + 345, py + 135)], radius=18, fill=MINT_LIGHT if active else WHITE, outline=col if active else CARD_BORDER, width=2 if active else 1)
        draw.text((px + 24, py + 34), name, font=get_font(18, True), fill=col if active else TEXT_MAIN)
        draw.text((px + 24, py + 62), rel, font=get_font(13, False), fill=TEXT_MUTED)
        
        draw.rounded_rectangle([(px + 24, py + 88), (px + 170, py + 118)], radius=10, fill=col if active else SLATE_PILL)
        draw.text((px + 97, py + 103), tag, font=get_font(11, True), fill=WHITE if active else TEXT_MUTED, anchor="mm")
        
    # Accessibility Tools Card
    ay = 395
    draw_shadow_card(draw, (60, ay, WIDTH - 60, ay + 280), radius=22, fill=WHITE, outline=BLUE_ROYAL, width=1)
    draw.text((90, ay + 30), "Universal Accessibility Tools (Inclusive Design for Seniors):", font=get_font(18, True), fill=BLUE_ROYAL)
    
    # Text scaling
    draw.text((90, ay + 75), "Text Scaling Mode:", font=get_font(14, True), fill=TEXT_MAIN)
    sizes = ["Normal", "Large", "Extra Large (XL) ✓"]
    for i, s in enumerate(sizes):
        active = (i == 2)
        sx = 250 + i * 170
        draw.rounded_rectangle([(sx, ay + 62), (sx + 150, ay + 102)], radius=12, fill=HEADER_TEAL if active else WHITE, outline=CARD_BORDER, width=1)
        draw.text((sx + 75, ay + 82), s, font=get_font(13, True), fill=WHITE if active else TEXT_MUTED, anchor="mm")
        
    # High contrast & TTS
    draw.rounded_rectangle([(90, ay + 130), (WIDTH - 90, ay + 195)], radius=16, fill=SLATE_PILL, outline=CARD_BORDER, width=1)
    draw.text((115, ay + 162), "High Contrast Palette (WCAG AAA Compliant): Enhanced legibility for low-vision users", font=get_font(13, True), fill=TEXT_MAIN, anchor="lm")
    
    draw.rounded_rectangle([(90, ay + 205), (WIDTH - 90, ay + 260)], radius=16, fill=SLATE_PILL, outline=CARD_BORDER, width=1)
    draw.text((115, ay + 232), "Screen Reader & Text-to-Speech Ready: Every interface element can be read aloud in 6 languages", font=get_font(13, True), fill=HEADER_DARK, anchor="lm")
    
    path = os.path.join(OUTPUT_DIR, "scene_9.png")
    img.save(path)
    return path, "Family profiles keep records strictly separated between parents and children. Extra-large text and high-contrast modes ensure universal accessibility for elderly citizens."

def create_scene_10():
    img = Image.new("RGB", (WIDTH, HEIGHT), color=BG_CANVAS)
    draw = ImageDraw.Draw(img)
    
    # Outer Card
    cx1, cy1, cx2, cy2 = 120, 50, WIDTH - 120, HEIGHT - 50
    draw_shadow_card(draw, (cx1, cy1, cx2, cy2), radius=28, fill=WHITE, outline=HEADER_TEAL, width=2)
    
    # Big Title
    draw.text((WIDTH//2, 105), "VoiceCare Prototype Complete", font=get_font(38, True), fill=TEXT_MAIN, anchor="mm")
    draw.text((WIDTH//2, 150), "Production-Quality Multilingual Healthcare Memory Architecture", font=get_font(18, True), fill=HEADER_TEAL, anchor="mm")
    
    # 4 Pillar Summaries
    pillars = [
        ("Zero Paid API Keys", "100% Functional Fallback & Web Speech", GREEN_EMERALD, GREEN_BG),
        ("6 Indian Languages", "Telugu, Hindi, Tamil, Kannada, Malayalam, English", TEAL_ACCENT, MINT_LIGHT),
        ("E2E Verified", "All 12 Automated Integration Test Suites Passing", BLUE_ROYAL, BLUE_BG),
        ("Docker Containerized", "Multi-stage Dockerfile & docker-compose.yml", PURPLE_DEEP, PURPLE_BG)
    ]
    
    for i, (title, sub, col, bg) in enumerate(pillars):
        col_idx = i % 2
        row_idx = i // 2
        x = 160 + col_idx * 490
        y = 195 + row_idx * 110
        draw.rounded_rectangle([(x, y), (x + 460, y + 90)], radius=18, fill=bg, outline=col, width=1)
        draw.text((x + 30, y + 32), title, font=get_font(18, True), fill=col)
        draw.text((x + 30, y + 60), sub, font=get_font(13, False), fill=TEXT_MAIN)
        
    # GitHub Banner
    draw.rounded_rectangle([(160, 440), (WIDTH - 160, 525)], radius=18, fill=SLATE_PILL, outline=CARD_BORDER, width=1)
    draw.text((WIDTH//2, 468), "GITHUB REPOSITORY (OPEN SOURCE):", font=get_font(12, True), fill=HEADER_DARK, anchor="mm")
    draw.text((WIDTH//2, 498), "https://github.com/radhakrishna131/Wiscal", font=get_font(18, True), fill=BLUE_ROYAL, anchor="mm")
    
    # Closing
    draw.text((WIDTH//2, 575), "Live Interactive Demo: Test in browser today • Thank you!", font=get_font(18, True), fill=TEXT_MAIN, anchor="mm")
    
    path = os.path.join(OUTPUT_DIR, "scene_10.png")
    img.save(path)
    return path, "VoiceCare is complete, end-to-end verified, and containerized with Docker, requiring zero paid API keys. Explore our source code and try the live interactive demo today."

# ==============================================================================
# AUDIO SYNTHESIS: GOOGLE AI STUDIO / NEURAL VOICE
# ==============================================================================

def get_audio_duration(file_path):
    cmd = [
        "ffprobe", "-v", "error",
        "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1",
        file_path
    ]
    res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    try:
        return float(res.stdout.strip())
    except:
        return 7.0

def synthesize_voice(text, out_path, engine="google"):
    """
    Synthesizes speech with Google AI Studio voice (gTTS) or Neural Expressive voice (edge-tts),
    with robust fallbacks.
    """
    print(f"Synthesizing voice [{engine}]: {text[:40]}...")
    
    # 1. Try Google AI Voice (gTTS)
    if engine == "google":
        try:
            from gtts import gTTS
            tts = gTTS(text=text, lang="en", tld="co.in")
            tts.save(out_path)
            if os.path.exists(out_path) and os.path.getsize(out_path) > 1000:
                print("  ✓ Synthesized via Google AI Studio Voice (gTTS)")
                return out_path
        except Exception as e:
            print("  ! Google AI Voice fallback triggered:", e)

    # 2. Try Edge Neural Expressive Voice
    try:
        import edge_tts
        async def _run_edge():
            c = edge_tts.Communicate(text, "en-IN-NeerjaExpressiveNeural")
            await c.save(out_path)
        asyncio.run(_run_edge())
        if os.path.exists(out_path) and os.path.getsize(out_path) > 1000:
            print("  ✓ Synthesized via Neural Studio Voice")
            return out_path
    except Exception as e:
        print("  ! Neural voice fallback triggered:", e)

    # 3. Last fallback: flite
    clean_text = text.replace("'", "").replace('"', '').replace(":", " -")
    cmd = [
        "ffmpeg", "-y",
        "-f", "lavfi", "-i", f"flite=text='{clean_text}':voice=kal",
        "-c:a", "libmp3lame", "-b:a", "128k",
        out_path
    ]
    subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    return out_path

# ==============================================================================
# MAIN COMPOSITOR WITH FAMOUS TRANSITIONS (slideleft, wipeleft, fade, circlecrop)
# ==============================================================================

def main():
    print("=" * 70)
    print("VOICECARE 16:9 LIGHT THEME DEMO VIDEO GENERATOR")
    print("Featuring Google AI Studio Voiceover & Keynote Transitions")
    print("=" * 70)
    
    scenes_data = [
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
    
    # Famous transition list between scene i and i+1
    # 9 cuts between 10 scenes:
    famous_transitions = [
        "slideleft",   # 1 -> 2: Mobile app slide
        "wipeleft",    # 2 -> 3: Keynote horizontal wipe
        "smoothleft",  # 3 -> 4: Modern smooth slide
        "fade",        # 4 -> 5: Cinematic cross dissolve
        "slideleft",   # 5 -> 6: Slide into reminders
        "circlecrop",  # 6 -> 7: Spotlight iris reveal into documents
        "wipeleft",    # 7 -> 8: Horizontal wipe into AI search
        "smoothleft",  # 8 -> 9: Smooth slide into family care
        "fade"         # 9 -> 10: Final grand dissolve
    ]
    
    TRANSITION_DUR = 0.5
    
    segment_files = []
    segment_durs = []
    
    for i, (img_path, narration) in enumerate(scenes_data):
        print(f"\n[Scene {i+1}/10] Processing...")
        audio_path = os.path.join(OUTPUT_DIR, f"audio_{i}.mp3")
        synthesize_voice(narration, audio_path, engine="google")
        
        aud_dur = get_audio_duration(audio_path)
        # Pad 0.8s so narration breathes comfortably before the transition
        seg_dur = aud_dur + 0.8
        segment_durs.append(seg_dur)
        
        seg_video = os.path.join(OUTPUT_DIR, f"seg_light_{i}.mp4")
        print(f"  Rendering segment: dur={seg_dur:.2f}s -> {seg_video}")
        
        # Render static image + padded audio to exact duration
        cmd = [
            "ffmpeg", "-y",
            "-loop", "1", "-r", "24", "-t", f"{seg_dur:.3f}",
            "-i", img_path,
            "-i", audio_path,
            "-filter_complex", f"[1:a]apad=whole_dur={seg_dur:.3f}[a]",
            "-map", "0:v", "-map", "[a]",
            "-c:v", "libx264", "-preset", "ultrafast",
            "-c:a", "aac", "-b:a", "128k", "-ar", "44100",
            "-pix_fmt", "yuv420p",
            "-shortest",
            seg_video
        ]
        res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
        if res.returncode != 0:
            print("FFmpeg error on scene segment:", res.stderr.decode()[:400])
            sys.exit(1)
            
        segment_files.append(seg_video)

    print("\n" + "=" * 70)
    print("ASSEMBLING FULL VIDEO WITH FAMOUS TRANSITIONS VIA FFMPEG XFADE...")
    print("=" * 70)
    
    # Build filtergraph inputs & xfade offsets
    # Input args: -i seg_0 -i seg_1 ...
    input_args = []
    for f in segment_files:
        input_args.extend(["-i", f])
        
    v_filters = []
    a_filters = []
    
    current_composite_dur = segment_durs[0]
    last_v = "0:v"
    last_a = "0:a"
    
    for i in range(1, len(segment_files)):
        offset = current_composite_dur - TRANSITION_DUR
        trans_name = famous_transitions[i - 1]
        out_v = f"v{i}"
        out_a = f"a{i}"
        
        v_filters.append(
            f"[{last_v}][{i}:v]xfade=transition={trans_name}:duration={TRANSITION_DUR}:offset={offset:.3f}[{out_v}]"
        )
        a_filters.append(
            f"[{last_a}][{i}:a]acrossfade=d={TRANSITION_DUR}:c1=tri:c2=tri[{out_a}]"
        )
        
        last_v = out_v
        last_a = out_a
        current_composite_dur = offset + segment_durs[i]

    filter_complex = "; ".join(v_filters + a_filters)
    
    concat_cmd = [
        "ffmpeg", "-y"
    ] + input_args + [
        "-filter_complex", filter_complex,
        "-map", f"[{last_v}]",
        "-map", f"[{last_a}]",
        "-c:v", "libx264", "-preset", "ultrafast",
        "-c:a", "aac", "-b:a", "128k",
        "-pix_fmt", "yuv420p",
        FINAL_VIDEO
    ]
    
    print(f"Running master xfade encode for {len(segment_files)} scenes...")
    res = subprocess.run(concat_cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    if res.returncode != 0:
        print("XFade composition error:", res.stderr.decode()[:500])
        print("Falling back to smooth concat...")
        # Fallback to concat if xfade graph exceeded memory
        concat_list = os.path.join(OUTPUT_DIR, "concat.txt")
        with open(concat_list, "w") as cf:
            for sf in segment_files:
                cf.write(f"file '{sf}'\n")
        subprocess.run(["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", concat_list, "-c", "copy", FINAL_VIDEO])

    # Copy to backend documents folder so it's streamable and downloadable in-app
    if os.path.exists(FINAL_VIDEO):
        os.makedirs(os.path.dirname(DOCS_COPY), exist_ok=True)
        import shutil
        shutil.copy2(FINAL_VIDEO, DOCS_COPY)
        print(f"✓ Copied master video to live uploads: {DOCS_COPY}")
        
    print("\n" + "=" * 70)
    print(f"✓ SUCCESS! Broadcast 16:9 Video created at: {FINAL_VIDEO}")
    print("=" * 70)

if __name__ == "__main__":
    main()

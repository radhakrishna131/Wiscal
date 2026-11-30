require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

// Initialize database
const { db } = require('./database/db');

// Scheduler
const { schedulerInstance } = require('./services/reminderScheduler');

// Routes
const authRoutes = require('./routes/authRoutes');
const profileRoutes = require('./routes/profileRoutes');
const medicalHistoryRoutes = require('./routes/medicalHistoryRoutes');
const medicationRoutes = require('./routes/medicationRoutes');
const reminderRoutes = require('./routes/reminderRoutes');
const documentRoutes = require('./routes/documentRoutes');
const searchRoutes = require('./routes/searchRoutes');
const voiceAssistantRoutes = require('./routes/voiceAssistantRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Ensure upload folder exists
const uploadDir = path.join(__dirname, '../uploads/documents');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}
app.use('/uploads/documents', express.static(uploadDir));

// API Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    product: 'VoiceCare',
    tagline: 'Your Health. Your Language. Your Voice.',
    version: '1.0.0',
    mode: process.env.OPENAI_API_KEY ? 'cloud_ai_active' : 'local_multilingual_fallback',
    supported_languages: ['te', 'hi', 'ta', 'kn', 'ml', 'en'],
    timestamp: new Date().toISOString()
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/profiles', profileRoutes);
app.use('/api/medical-history', medicalHistoryRoutes);
app.use('/api/medications', medicationRoutes);
app.use('/api/reminders', reminderRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/voice', voiceAssistantRoutes);

// If frontend production build exists, serve it
const frontendDistPath = path.join(__dirname, '../../frontend/dist');
if (fs.existsSync(frontendDistPath)) {
  console.log('[Server] Serving built frontend from:', frontendDistPath);
  app.use(express.static(frontendDistPath));
  app.get('*', (req, res) => {
    // Avoid intercepting API routes
    if (req.path.startsWith('/api/')) {
      return res.status(404).json({ error: 'Endpoint not found' });
    }
    res.sendFile(path.join(frontendDistPath, 'index.html'));
  });
}

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('[Server] Unhandled error:', err.message, err.stack);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error occurred.'
  });
});

// Start reminder scheduler
schedulerInstance.start();

// Listen
const server = app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`  VoiceCare Server is running on port ${PORT}`);
  console.log(`  Health Check: http://localhost:${PORT}/api/health`);
  console.log(`====================================================`);
});

module.exports = { app, server };

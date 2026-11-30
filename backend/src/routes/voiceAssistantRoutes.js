const express = require('express');
const router = express.Router();
const voiceAssistantController = require('../controllers/voiceAssistantController');
const { authenticateToken } = require('../middleware/auth');

router.use(authenticateToken);

router.post('/process', voiceAssistantController.processVoice);
router.post('/confirm-save', voiceAssistantController.confirmAndSave);

module.exports = router;

const express = require('express');
const router = express.Router();
const reminderController = require('../controllers/reminderController');
const { authenticateToken } = require('../middleware/auth');

router.use(authenticateToken);

router.get('/', reminderController.getReminders);
router.get('/due', reminderController.getDueReminders);
router.post('/', reminderController.createReminder);
router.put('/:id', reminderController.updateReminder);
router.delete('/:id', reminderController.deleteReminder);
router.post('/logs/:id/action', reminderController.handleReminderAction);

module.exports = router;

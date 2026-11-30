const express = require('express');
const router = express.Router();
const medicalHistoryController = require('../controllers/medicalHistoryController');
const { authenticateToken } = require('../middleware/auth');

router.use(authenticateToken);

router.get('/', medicalHistoryController.getMedicalHistory);
router.post('/', medicalHistoryController.createMedicalHistory);
router.put('/:id', medicalHistoryController.updateMedicalHistory);
router.delete('/:id', medicalHistoryController.deleteMedicalHistory);

module.exports = router;

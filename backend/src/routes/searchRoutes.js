const express = require('express');
const router = express.Router();
const searchController = require('../controllers/searchController');
const { authenticateToken } = require('../middleware/auth');

router.use(authenticateToken);

router.post('/', searchController.searchHealthRecords);

module.exports = router;

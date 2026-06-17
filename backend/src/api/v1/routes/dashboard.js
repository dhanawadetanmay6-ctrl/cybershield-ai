const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');

// GET /api/v1/dashboard - Full dashboard metrics
router.get('/', dashboardController.getDashboard);

module.exports = router;

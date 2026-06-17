const express = require('express');
const router = express.Router();

// Import route modules
router.use('/analyze', require('./routes/analyze'));
router.use('/url', require('./routes/url'));
router.use('/dashboard', require('./routes/dashboard'));

module.exports = router;
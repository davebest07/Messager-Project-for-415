/**
 * routes/statsRoutes.js
 *
 * Mounted at /stats in app.js.
 */
const express = require('express');
const router = express.Router();
const statsController = require('../controllers/statsController');
const { isAuthenticated } = require('../middleware/auth');

router.get('/', isAuthenticated, statsController.getStats);

module.exports = router;

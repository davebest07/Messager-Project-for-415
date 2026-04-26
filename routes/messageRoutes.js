/**
 * routes/messageRoutes.js
 *
 * Mounted at /topics in app.js, so the full path is /topics/:id/messages.
 */
const express = require('express');
const router = express.Router();
const messageController = require('../controllers/messageController');
const { isAuthenticated } = require('../middleware/auth');

router.post('/:id/messages', isAuthenticated, messageController.postMessage);

module.exports = router;

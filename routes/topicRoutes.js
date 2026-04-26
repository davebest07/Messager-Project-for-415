/**
 * routes/topicRoutes.js
 *
 * MVC: Routes delegate entirely to topicController.
 * /new is defined before /:id to prevent "new" being treated as an ID.
 */
const express = require('express');
const router = express.Router();
const topicController = require('../controllers/topicController');
const { isAuthenticated } = require('../middleware/auth');

router.get('/', isAuthenticated, topicController.getTopics);

// Must come before /:id to avoid route shadowing
router.post('/new', isAuthenticated, topicController.createTopic);

router.get('/:id', isAuthenticated, topicController.getTopicDetail);
router.post('/:id/subscribe', isAuthenticated, topicController.subscribeTopic);
router.post('/:id/unsubscribe', isAuthenticated, topicController.unsubscribeTopic);

module.exports = router;

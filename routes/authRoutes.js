/**
 * routes/authRoutes.js
 *
 * MVC: Routes delegate entirely to authController.
 * No business logic here — only path-to-controller mapping.
 */
const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { isAuthenticated } = require('../middleware/auth');

router.get('/register', authController.getRegister);
router.post('/register', authController.postRegister);

router.get('/login', authController.getLogin);
router.post('/login', authController.postLogin);

router.get('/logout', isAuthenticated, authController.getLogout);
router.get('/dashboard', isAuthenticated, authController.getDashboard);

module.exports = router;

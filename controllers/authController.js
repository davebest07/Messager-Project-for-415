/**
 * controllers/authController.js
 *
 * Handles user registration, login, logout, and the dashboard.
 * MVC: all business logic lives here — routes delegate, views only display.
 */
const User = require('../models/User');
const Topic = require('../models/Topic');
const Message = require('../models/Message');

// ── GET /register ─────────────────────────────────────────────────────────────
exports.getRegister = (req, res) => {
  res.render('register', { title: 'Create Account' });
};

// ── POST /register ────────────────────────────────────────────────────────────
exports.postRegister = async (req, res) => {
  const { username, email, password, confirmPassword } = req.body;

  if (!username || !email || !password || !confirmPassword) {
    req.session.flash = { error: 'All fields are required.' };
    return res.redirect('/register');
  }

  if (password !== confirmPassword) {
    req.session.flash = { error: 'Passwords do not match.' };
    return res.redirect('/register');
  }

  if (password.length < 6) {
    req.session.flash = { error: 'Password must be at least 6 characters.' };
    return res.redirect('/register');
  }

  try {
    const existing = await User.findOne({ $or: [{ email }, { username }] });
    if (existing) {
      req.session.flash = { error: 'That username or email is already registered.' };
      return res.redirect('/register');
    }

    await User.create({ username, email, password });
    req.session.flash = { success: 'Account created! You can now sign in.' };
    res.redirect('/login');
  } catch (err) {
    console.error('[authController] Register error:', err);
    req.session.flash = { error: 'Registration failed. Please try again.' };
    res.redirect('/register');
  }
};

// ── GET /login ────────────────────────────────────────────────────────────────
exports.getLogin = (req, res) => {
  res.render('login', { title: 'Sign In' });
};

// ── POST /login ───────────────────────────────────────────────────────────────
exports.postLogin = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    req.session.flash = { error: 'Email and password are required.' };
    return res.redirect('/login');
  }

  try {
    const user = await User.findOne({ email });
    if (!user) {
      req.session.flash = { error: 'Invalid email or password.' };
      return res.redirect('/login');
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      req.session.flash = { error: 'Invalid email or password.' };
      return res.redirect('/login');
    }

    // Store minimal user data in session (never store the full Mongoose doc)
    req.session.user = {
      _id: user._id.toString(),
      username: user.username,
      email: user.email,
    };

    req.session.flash = { success: `Welcome back, @${user.username}!` };
    res.redirect('/dashboard');
  } catch (err) {
    console.error('[authController] Login error:', err);
    req.session.flash = { error: 'Login failed. Please try again.' };
    res.redirect('/login');
  }
};

// ── GET /logout ───────────────────────────────────────────────────────────────
exports.getLogout = (req, res) => {
  req.session.destroy((err) => {
    if (err) console.error('[authController] Session destroy error:', err);
    res.redirect('/login');
  });
};

// ── GET /dashboard ────────────────────────────────────────────────────────────
// T2.1: Shows the 2 most recent messages for each topic the user is subscribed to
exports.getDashboard = async (req, res) => {
  try {
    const userId = req.session.user._id;

    // Find all topics this user is subscribed to
    const subscribedTopics = await Topic.find({ subscribers: userId })
      .populate('createdBy', 'username')
      .sort({ createdAt: -1 });

    // For each subscribed topic, fetch the 2 most recent messages
    const topicsWithMessages = await Promise.all(
      subscribedTopics.map(async (topic) => {
        const messages = await Message.find({ topic: topic._id })
          .populate('author', 'username')
          .sort({ createdAt: -1 })
          .limit(2);
        return { topic, messages };
      })
    );

    res.render('dashboard', {
      title: 'Dashboard',
      topicsWithMessages,
    });
  } catch (err) {
    console.error('[authController] Dashboard error:', err);
    req.session.flash = { error: 'Failed to load dashboard.' };
    res.redirect('/login');
  }
};

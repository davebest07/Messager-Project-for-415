require('dotenv').config();
const express = require('express');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const path = require('path');

const DatabaseSingleton = require('./patterns/singleton');
const authRoutes = require('./routes/authRoutes');
const topicRoutes = require('./routes/topicRoutes');
const messageRoutes = require('./routes/messageRoutes');
const statsRoutes = require('./routes/statsRoutes');

const app = express();

// ── Connect to MongoDB via Singleton Pattern ──────────────────────────────────
// First call: creates the connection. Second call demonstrates singleton reuse.
DatabaseSingleton.getInstance();
DatabaseSingleton.getInstance(); // logs "Returning existing DB instance"

// ── View Engine ───────────────────────────────────────────────────────────────
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// ── Static Files ──────────────────────────────────────────────────────────────
app.use(express.static(path.join(__dirname, 'public')));

// ── Body Parsing ──────────────────────────────────────────────────────────────
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// ── Session ───────────────────────────────────────────────────────────────────
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'fallback-dev-secret-change-in-prod',
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
      mongoUrl: process.env.MONGODB_URI,
      ttl: 24 * 60 * 60,
      autoRemove: 'native',
    }),
    cookie: {
      maxAge: 1000 * 60 * 60 * 24,
      httpOnly: true,
    },
  })
);

// ── Global Locals Middleware ──────────────────────────────────────────────────
// Makes flash messages, current user, and formatDate helper available in all views
app.use((req, res, next) => {
  res.locals.flash = req.session.flash || {};
  req.session.flash = {};
  res.locals.user = req.session.user || null;
  res.locals.formatDate = (date) => {
    if (!date) return '';
    const d = new Date(date);
    return (
      d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
      ' at ' +
      d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
    );
  };
  next();
});

// ── Root Redirect ─────────────────────────────────────────────────────────────
app.get('/', (req, res) => {
  if (req.session && req.session.user) return res.redirect('/dashboard');
  res.redirect('/login');
});

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/', authRoutes);
app.use('/topics', topicRoutes);
app.use('/topics', messageRoutes);
app.use('/stats', statsRoutes);

// ── 404 Handler ───────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).send(`
    <html><body style="background:#0d1117;color:#e6edf3;font-family:sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;flex-direction:column;">
      <h1 style="color:#58a6ff;font-size:4rem;margin:0">404</h1>
      <p>Page not found</p>
      <a href="/" style="color:#58a6ff">Go Home →</a>
    </body></html>
  `);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`\n  ◈  MessageBoard running → http://localhost:${PORT}\n`);
});

module.exports = app;

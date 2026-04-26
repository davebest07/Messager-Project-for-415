/**
 * middleware/auth.js
 *
 * Authentication guard middleware.
 * Protects routes that require a logged-in session.
 */

const isAuthenticated = (req, res, next) => {
  if (req.session && req.session.user) {
    // Sync res.locals so views can access currentUser
    res.locals.user = req.session.user;
    return next();
  }
  req.session.flash = { error: 'Please log in to continue.' };
  res.redirect('/login');
};

module.exports = { isAuthenticated };

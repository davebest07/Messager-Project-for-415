/**
 * config/db.js
 *
 * Database configuration module.
 * NOTE: The actual mongoose connection is managed exclusively by
 * /patterns/singleton.js (Singleton Pattern) to ensure a single
 * connection instance throughout the application lifecycle.
 *
 * This module exports the mongoose instance for use in models.
 */
const mongoose = require('mongoose');

module.exports = mongoose;

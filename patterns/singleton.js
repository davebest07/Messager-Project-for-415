/**
 * patterns/singleton.js
 *
 * ╔══════════════════════════════════════════════════════════════════╗
 * ║              DESIGN PATTERN: SINGLETON                          ║
 * ╠══════════════════════════════════════════════════════════════════╣
 * ║  Intent: Ensure a class has only ONE instance and provide a     ║
 * ║  global access point to it.                                     ║
 * ║                                                                  ║
 * ║  Application: MongoDB connection management. No matter how      ║
 * ║  many times getInstance() is called across the app, only ONE    ║
 * ║  mongoose.connect() call is ever made.                          ║
 * ╚══════════════════════════════════════════════════════════════════╝
 */

const mongoose = require('mongoose');

class DatabaseSingleton {
  /**
   * _instance holds the single shared instance.
   * Initialized to null — set on first call to getInstance().
   */
  static _instance = null;

  /**
   * Private constructor prevents direct instantiation via `new`.
   * All access must go through getInstance().
   */
  constructor() {
    // Guard: block direct instantiation after singleton is created
    if (DatabaseSingleton._instance) {
      throw new Error(
        '[Singleton] Use DatabaseSingleton.getInstance() — direct instantiation is not allowed.'
      );
    }
    this._connect();
  }

  /**
   * _connect() — called once by the constructor on first instantiation.
   * Wraps mongoose.connect() so it is only ever invoked here.
   */
  _connect() {
    mongoose
      .connect(process.env.MONGODB_URI)
      .then(() => {
        console.log('[Singleton] ✓ MongoDB connected successfully via DatabaseSingleton');
      })
      .catch((err) => {
        console.error('[Singleton] ✗ MongoDB connection failed:', err.message);
        process.exit(1);
      });
  }

  /**
   * getInstance() — The Singleton access point.
   *
   * First call:  creates the DatabaseSingleton, establishing the connection.
   * Every call after: returns the SAME instance without reconnecting.
   *
   * The console.log on subsequent calls provides observable proof that
   * the singleton is being reused (required by T7).
   */
  static getInstance() {
    if (!DatabaseSingleton._instance) {
      console.log('[Singleton] Creating new DB instance — first initialization');
      DatabaseSingleton._instance = new DatabaseSingleton();
    } else {
      // SINGLETON PROOF: This log appears on every call after the first
      console.log('[Singleton] Returning existing DB instance — connection reused');
    }
    return DatabaseSingleton._instance;
  }

  /**
   * getConnection() — exposes the underlying mongoose connection
   * for any module that needs direct access.
   */
  getConnection() {
    return mongoose.connection;
  }
}

module.exports = DatabaseSingleton;

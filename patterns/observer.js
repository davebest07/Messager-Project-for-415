/**
 * patterns/observer.js
 *
 * ╔══════════════════════════════════════════════════════════════════╗
 * ║              DESIGN PATTERN: OBSERVER                           ║
 * ╠══════════════════════════════════════════════════════════════════╣
 * ║  Intent: Define a one-to-many dependency between objects so     ║
 * ║  that when one object (Subject) changes state, all dependents   ║
 * ║  (Observers/Listeners) are notified automatically.              ║
 * ║                                                                  ║
 * ║  Application: TopicObserver is the Subject. Controllers call    ║
 * ║  notify() on specific events. Registered listeners react to     ║
 * ║  those events without the controllers knowing about them.       ║
 * ║                                                                  ║
 * ║  Events:                                                         ║
 * ║    'message:posted'  → fires when a new message is created      ║
 * ║    'topic:accessed'  → fires when a topic detail page is viewed ║
 * ║    'topic:created'   → fires when a new topic is created        ║
 * ╚══════════════════════════════════════════════════════════════════╝
 */

class TopicObserver {
  constructor() {
    /**
     * listeners — a map of event names to arrays of callback functions.
     * Structure: { 'event:name': [fn1, fn2, ...], ... }
     */
    this.listeners = {};
    console.log('[Observer] TopicObserver instance created');
  }

  /**
   * subscribe(event, listener)
   * Registers a listener callback for a given event name.
   * Multiple listeners can subscribe to the same event.
   *
   * @param {string}   event    - The event name to listen for
   * @param {Function} listener - Callback invoked when event fires
   */
  subscribe(event, listener) {
    if (!this.listeners[event]) {
      this.listeners[event] = [];
    }
    this.listeners[event].push(listener);
    console.log(
      `[Observer] Listener registered for event: "${event}" (total: ${this.listeners[event].length})`
    );
  }

  /**
   * unsubscribe(event, listener)
   * Removes a specific listener from an event's callback list.
   * Uses reference equality to find the correct listener to remove.
   *
   * @param {string}   event    - The event name
   * @param {Function} listener - The exact function reference to remove
   */
  unsubscribe(event, listener) {
    if (!this.listeners[event]) return;
    const before = this.listeners[event].length;
    this.listeners[event] = this.listeners[event].filter((l) => l !== listener);
    const after = this.listeners[event].length;
    if (before !== after) {
      console.log(`[Observer] Listener removed from event: "${event}"`);
    }
  }

  /**
   * notify(event, data)
   * Dispatches an event, calling every registered listener with data.
   * This is the core of the Observer pattern — controllers call this
   * without knowing which (or how many) listeners will respond.
   *
   * @param {string} event - The event name to dispatch
   * @param {Object} data  - Payload passed to each listener
   */
  notify(event, data) {
    if (!this.listeners[event] || this.listeners[event].length === 0) {
      return;
    }
    console.log(
      `[Observer] Event "${event}" fired → notifying ${this.listeners[event].length} listener(s)`
    );
    this.listeners[event].forEach((listener) => {
      try {
        listener(data);
      } catch (err) {
        console.error(`[Observer] Listener error for event "${event}":`, err.message);
      }
    });
  }
}

// ── Shared singleton observer instance ───────────────────────────────────────
// All controllers import this same instance, ensuring events are centralized.
const topicObserver = new TopicObserver();

// ── Register Default Application Listeners ───────────────────────────────────

/**
 * Listener: message:posted
 * Triggered by messageController when a new message is created.
 * Logs activity — could be extended to send notifications, update feeds, etc.
 */
topicObserver.subscribe('message:posted', (data) => {
  console.log(
    `[Observer] 💬 New message in "${data.topicTitle}" by @${data.authorName}: "${data.content}..."`
  );
});

/**
 * Listener: topic:accessed
 * Triggered by topicController when a topic detail page is viewed.
 * The accessCount has already been incremented in the DB before this fires.
 */
topicObserver.subscribe('topic:accessed', (data) => {
  console.log(
    `[Observer] 👁  Topic "${data.topicTitle}" accessed — accessCount now: ${data.accessCount}`
  );
});

/**
 * Listener: topic:created
 * Triggered by topicController when a new topic is created.
 */
topicObserver.subscribe('topic:created', (data) => {
  console.log(
    `[Observer] ✚  New topic created: "${data.topicTitle}" by @${data.createdBy}`
  );
});

module.exports = topicObserver;

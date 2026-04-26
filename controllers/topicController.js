/**
 * controllers/topicController.js
 *
 * Handles topic listing, creation, detail view, and subscription management.
 * Uses the Observer pattern to notify listeners on key events.
 */
const Topic = require('../models/Topic');
const Message = require('../models/Message');
const topicObserver = require('../patterns/observer'); // OBSERVER PATTERN

// ── GET /topics ───────────────────────────────────────────────────────────────
// T2.2: All topics with subscribe/unsubscribe buttons
exports.getTopics = async (req, res) => {
  try {
    const userId = req.session.user._id;
    const topics = await Topic.find()
      .populate('createdBy', 'username')
      .sort({ createdAt: -1 });

    res.render('topics', {
      title: 'Browse Topics',
      topics,
      userId,
    });
  } catch (err) {
    console.error('[topicController] getTopics error:', err);
    req.session.flash = { error: 'Failed to load topics.' };
    res.redirect('/dashboard');
  }
};

// ── POST /topics/new ──────────────────────────────────────────────────────────
// T3: Create a new topic; creator is automatically subscribed
exports.createTopic = async (req, res) => {
  const { title } = req.body;
  const userId = req.session.user._id;

  if (!title || !title.trim()) {
    req.session.flash = { error: 'Topic title is required.' };
    return res.redirect('/topics');
  }

  if (title.trim().length < 3) {
    req.session.flash = { error: 'Topic title must be at least 3 characters.' };
    return res.redirect('/topics');
  }

  try {
    const topic = await Topic.create({
      title: title.trim(),
      createdBy: userId,
      subscribers: [userId], // Auto-subscribe the creator (T3)
    });

    // OBSERVER PATTERN: Notify that a new topic was created (T6)
    topicObserver.notify('topic:created', {
      topicTitle: topic.title,
      createdBy: req.session.user.username,
    });

    req.session.flash = {
      success: `Topic "${topic.title}" created! You are automatically subscribed.`,
    };
    res.redirect('/topics');
  } catch (err) {
    console.error('[topicController] createTopic error:', err);
    req.session.flash = { error: 'Failed to create topic. Please try again.' };
    res.redirect('/topics');
  }
};

// ── GET /topics/:id ───────────────────────────────────────────────────────────
// T4: Topic detail page — increments accessCount, shows all messages
exports.getTopicDetail = async (req, res) => {
  try {
    const userId = req.session.user._id;
    const topic = await Topic.findById(req.params.id).populate('createdBy', 'username');

    if (!topic) {
      req.session.flash = { error: 'Topic not found.' };
      return res.redirect('/topics');
    }

    // Increment accessCount every time this page is viewed (T8)
    topic.accessCount += 1;
    await topic.save();

    // OBSERVER PATTERN: Notify stats tracker that topic was accessed (T6)
    topicObserver.notify('topic:accessed', {
      topicTitle: topic.title,
      accessCount: topic.accessCount,
    });

    // Fetch all messages newest-first
    const messages = await Message.find({ topic: topic._id })
      .populate('author', 'username')
      .sort({ createdAt: -1 });

    const isSubscribed = topic.subscribers.some(
      (sub) => sub.toString() === userId
    );

    res.render('topic-detail', {
      title: topic.title,
      topic,
      messages,
      isSubscribed,
    });
  } catch (err) {
    console.error('[topicController] getTopicDetail error:', err);
    req.session.flash = { error: 'Failed to load topic.' };
    res.redirect('/topics');
  }
};

// ── POST /topics/:id/subscribe ────────────────────────────────────────────────
exports.subscribeTopic = async (req, res) => {
  try {
    const userId = req.session.user._id;
    const topic = await Topic.findById(req.params.id);

    if (!topic) {
      req.session.flash = { error: 'Topic not found.' };
      return res.redirect('/topics');
    }

    const alreadySubscribed = topic.subscribers.some(
      (sub) => sub.toString() === userId
    );

    if (!alreadySubscribed) {
      topic.subscribers.push(userId);
      await topic.save();
      req.session.flash = { success: `Subscribed to "${topic.title}".` };
    } else {
      req.session.flash = { error: 'You are already subscribed to this topic.' };
    }

    res.redirect('/topics');
  } catch (err) {
    console.error('[topicController] subscribeTopic error:', err);
    req.session.flash = { error: 'Failed to subscribe.' };
    res.redirect('/topics');
  }
};

// ── POST /topics/:id/unsubscribe ──────────────────────────────────────────────
exports.unsubscribeTopic = async (req, res) => {
  try {
    const userId = req.session.user._id;
    const topic = await Topic.findById(req.params.id);

    if (!topic) {
      req.session.flash = { error: 'Topic not found.' };
      return res.redirect('/topics');
    }

    topic.subscribers = topic.subscribers.filter(
      (sub) => sub.toString() !== userId
    );
    await topic.save();

    req.session.flash = { success: `Unsubscribed from "${topic.title}".` };
    res.redirect('/topics');
  } catch (err) {
    console.error('[topicController] unsubscribeTopic error:', err);
    req.session.flash = { error: 'Failed to unsubscribe.' };
    res.redirect('/topics');
  }
};

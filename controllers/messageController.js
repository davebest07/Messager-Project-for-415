/**
 * controllers/messageController.js
 *
 * Handles posting a new message to a topic.
 * Enforces that the user must be subscribed to post (T4).
 * Fires the Observer notification on new message (T6).
 */
const Message = require('../models/Message');
const Topic = require('../models/Topic');
const topicObserver = require('../patterns/observer'); // OBSERVER PATTERN

// ── POST /topics/:id/messages ─────────────────────────────────────────────────
exports.postMessage = async (req, res) => {
  const { content } = req.body;
  const userId = req.session.user._id;
  const topicId = req.params.id;

  if (!content || !content.trim()) {
    req.session.flash = { error: 'Message content cannot be empty.' };
    return res.redirect(`/topics/${topicId}`);
  }

  try {
    const topic = await Topic.findById(topicId);

    if (!topic) {
      req.session.flash = { error: 'Topic not found.' };
      return res.redirect('/topics');
    }

    // T4: Only subscribed users may post in a topic
    const isSubscribed = topic.subscribers.some(
      (sub) => sub.toString() === userId
    );

    if (!isSubscribed) {
      req.session.flash = {
        error: 'You must be subscribed to this topic to post messages.',
      };
      return res.redirect(`/topics/${topicId}`);
    }

    await Message.create({
      content: content.trim(),
      author: userId,
      topic: topicId,
    });

    // OBSERVER PATTERN: Notify listeners that a new message was posted (T6)
    topicObserver.notify('message:posted', {
      topicTitle: topic.title,
      authorName: req.session.user.username,
      content: content.trim().substring(0, 60),
    });

    req.session.flash = { success: 'Message posted!' };
    res.redirect(`/topics/${topicId}`);
  } catch (err) {
    console.error('[messageController] postMessage error:', err);
    req.session.flash = { error: 'Failed to post message. Please try again.' };
    res.redirect(`/topics/${topicId}`);
  }
};

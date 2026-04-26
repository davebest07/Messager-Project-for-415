/**
 * controllers/statsController.js
 *
 * T8: Aggregates topic statistics and renders the stats page.
 * Topics are sorted by accessCount (most accessed first).
 */
const Topic = require('../models/Topic');
const Message = require('../models/Message');

// ── GET /stats ────────────────────────────────────────────────────────────────
exports.getStats = async (req, res) => {
  try {
    // Sort by accessCount descending (most accessed at top)
    const topics = await Topic.find()
      .populate('createdBy', 'username')
      .sort({ accessCount: -1 });

    // For each topic, count messages in parallel
    const statsData = await Promise.all(
      topics.map(async (topic) => {
        const messageCount = await Message.countDocuments({ topic: topic._id });
        return {
          topic,
          messageCount,
          subscriberCount: topic.subscribers.length,
          accessCount: topic.accessCount,
        };
      })
    );

    // Totals for the summary row
    const totals = statsData.reduce(
      (acc, row) => ({
        accesses: acc.accesses + row.accessCount,
        messages: acc.messages + row.messageCount,
        subscribers: acc.subscribers + row.subscriberCount,
      }),
      { accesses: 0, messages: 0, subscribers: 0 }
    );

    res.render('stats', {
      title: 'Topic Statistics',
      statsData,
      totals,
    });
  } catch (err) {
    console.error('[statsController] getStats error:', err);
    req.session.flash = { error: 'Failed to load statistics.' };
    res.redirect('/dashboard');
  }
};

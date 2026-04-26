require('dotenv').config();

const mongoose = require('mongoose');
const DatabaseSingleton = require('./patterns/singleton');
const User = require('./models/User');
const Topic = require('./models/Topic');
const Message = require('./models/Message');

async function runSeed() {
  let demoUser = await User.findOne({
    $or: [{ email: 'john@university.edu' }, { username: 'john' }],
  });

  if (!demoUser) {
    demoUser = await User.create({
      username: 'john',
      email: 'john@university.edu',
      password: 'password123',
    });
    console.log('[seed] Created demo user: john@university.edu / password123');
  } else {
    console.log('[seed] Demo user already exists: john@university.edu');
  }

  let alice = await User.findOne({
    $or: [{ email: 'alice@university.edu' }, { username: 'alice' }],
  });
  if (!alice) {
    alice = await User.create({
      username: 'alice',
      email: 'alice@university.edu',
      password: 'password123',
    });
    console.log('[seed] Created second user: alice@university.edu / password123');
  }

  const topicSpecs = [
    {
      title: 'Software Design Patterns Discussion',
      accessCount: 18,
      messages: [
        'Singleton pattern is useful for shared resources like DB connections.',
        'Observer pattern decouples event producers from listeners nicely.',
        'MVC made our project structure much cleaner for grading.',
      ],
    },
    {
      title: 'Node.js Exam Prep Thread',
      accessCount: 11,
      messages: [
        'Remember middleware order in Express can change behavior a lot.',
        'Sessions persist login state better than storing auth in plain cookies.',
      ],
    },
    {
      title: 'Render Deployment Tips',
      accessCount: 7,
      messages: [
        'Always set MONGODB_URI and SESSION_SECRET in Render environment variables.',
      ],
    },
  ];

  for (const spec of topicSpecs) {
    let topic = await Topic.findOne({ title: spec.title });

    if (!topic) {
      topic = await Topic.create({
        title: spec.title,
        createdBy: demoUser._id,
        subscribers: [demoUser._id, alice._id],
        accessCount: spec.accessCount,
      });
      console.log(`[seed] Created topic: ${spec.title}`);
    } else {
      const subscriberIds = topic.subscribers.map((id) => id.toString());
      if (!subscriberIds.includes(demoUser._id.toString())) topic.subscribers.push(demoUser._id);
      if (!subscriberIds.includes(alice._id.toString())) topic.subscribers.push(alice._id);
      if (topic.accessCount < spec.accessCount) topic.accessCount = spec.accessCount;
      await topic.save();
      console.log(`[seed] Updated topic: ${spec.title}`);
    }

    const existingCount = await Message.countDocuments({ topic: topic._id });
    if (existingCount < spec.messages.length) {
      const toInsert = [];
      for (let i = existingCount; i < spec.messages.length; i += 1) {
        const authorId = i % 2 === 0 ? demoUser._id : alice._id;
        toInsert.push({
          content: spec.messages[i],
          author: authorId,
          topic: topic._id,
          createdAt: new Date(Date.now() - (spec.messages.length - i) * 3600 * 1000),
        });
      }
      if (toInsert.length) {
        await Message.insertMany(toInsert);
      }
      console.log(`[seed] Added ${toInsert.length} message(s) to: ${spec.title}`);
    } else {
      console.log(`[seed] Messages already present for: ${spec.title}`);
    }
  }

  console.log('\n[seed] Done. Demo data is ready.');
}

DatabaseSingleton.getInstance();

mongoose.connection.once('open', async () => {
  try {
    await runSeed();
  } catch (err) {
    console.error('[seed] Failed:', err);
  } finally {
    await mongoose.connection.close();
    process.exit(0);
  }
});

mongoose.connection.on('error', (err) => {
  console.error('[seed] Mongo connection error:', err.message);
  process.exit(1);
});

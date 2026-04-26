# Project-1 Report (MessageBoard)

## Student Project Summary
This project implements a message exchanging service (MessageBoard) where users can register/login, subscribe to topics, create topics, post messages, view recent subscribed-topic activity, and access topic usage statistics.  
Architecture patterns implemented: MVC, Observer, and Singleton.

## Tech/Deployment
- Backend: Node.js + Express.js
- Database: MongoDB + Mongoose
- Views: EJS
- Session/Auth: express-session + connect-mongo + bcryptjs
- Deployment target: Render.com (configured with `render.yaml`)

## Checklist (Required)

| Task | Max Points | Mark (√ / P / X) | Comments / Explanations |
|---|---:|:---:|---|
| T1 | 10 | √ | Topics are core message threads (`models/Topic.js`). Messages belong to topics (`models/Message.js`). |
| T2.1 | 20 | √ | On login/dashboard, app shows 2 most recent messages per subscribed topic (`controllers/authController.js` → `getDashboard`). |
| T2.2 | 10 | √ | Dashboard links to Topics page. Topics page shows all topics with Subscribe/Unsubscribe actions (`views/dashboard.ejs`, `views/topics.ejs`, `controllers/topicController.js`). |
| T3 | 15 | √ | Users can create new topics and are auto-subscribed on creation (`controllers/topicController.js` → `createTopic`). |
| T4 | 10 | √ | Users can post only in subscribed topics (`controllers/messageController.js` subscription check before create). |
| T5 | 10 | √ | MVC separation is implemented: models in `/models`, controllers in `/controllers`, routes in `/routes`, views in `/views`. Routes delegate to controllers only. |
| T6 | 10 | √ | Observer pattern implemented and used (`patterns/observer.js`). Events notified on topic access, topic creation, and message posting from controllers. |
| T7 | 5 | √ | Singleton DB access implemented (`patterns/singleton.js`) and used in `app.js`; reused instance log confirms behavior. |
| T8 | 10 | √ | Topic access count is incremented on topic detail view and reported in `/stats` with message/subscriber counts (`controllers/topicController.js`, `controllers/statsController.js`, `views/stats.ejs`). |

## Testing Link
- Local: `http://localhost:3000`
- Deployment: _(paste Render URL here after deploy)_

## Functional Test Notes
1. Register a new account from `/register`.
2. Login at `/login`; verify redirect to `/dashboard`.
3. Create a new topic from `/topics`; verify auto-subscription.
4. Subscribe/unsubscribe from topics list.
5. Open a topic detail page; verify messages load newest first.
6. Post a message in a subscribed topic; verify it appears.
7. Confirm dashboard shows up to 2 latest messages per subscribed topic.
8. Visit `/stats`; verify topic access count and totals are displayed/sorted.

## Notes for Marker
- Observer and Singleton files include explicit comments to make pattern intent clear:
  - `patterns/observer.js`
  - `patterns/singleton.js`
- Render deployment config and environment guidance included:
  - `render.yaml`
  - `.env` (local template values)

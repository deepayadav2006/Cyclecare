# CycleCare — Women's Period & Wellness Platform

CycleCare is a full-stack menstrual health, cycle tracking, and daily wellness web application built with **HTML5, CSS3, Vanilla JavaScript, Node.js, Express.js, and MongoDB Atlas (Mongoose)**.

---

## Features

### Public Pages
- **Homepage** (`/`) — Editorial landing page with brand illustration, feature highlights, wellness, nutrition, movement, and education previews
- **Login** (`/login`) & **Register** (`/register`) — Cookie-based JWT auth with bcrypt password hashing and password visibility toggles
- **About CycleCare** (`/about`)
- **Privacy & Data Information** (`/privacy`)

### Authenticated Platform (27 Pages)
- **Overview**: Personalized Dashboard (`/dashboard`)
- **Tracking**: Period Tracker (`/tracker`), Cycle Calendar (`/calendar`), Symptom Tracker (`/symptoms`), Mood Tracker (`/mood`)
- **Body & Health**: Interactive My Body Map (`/bodymap`), Period Pain SOS (`/painsos`), Cycle Phases Guide (`/phases`)
- **Wellness**: Hydration Tracker (`/hydration`), Sleep Tracker (`/sleep`), Exercise Library (`/exercises`), Daily Self-Care (`/selfcare`)
- **Nutrition**: Fruit & Nutrition Guide (`/nutrition`), Daily Meal Ideas (`/meals`)
- **Tools & Insights**: Health Journal (`/journal`), Printable Health Report (`/report`), Reminders (`/reminders`), Cycle Story Timeline (`/cycle-story`), Cycle Insights (`/insights`)
- **Education**: Women's Health Education (`/education`), PCOS Awareness Hub (`/pcos`), Period Product Guide (`/products`), Myth or Fact Quiz (`/quiz`)
- **Preparation**: Personal Care Routine (`/care-routine`), Doctor Visit Prep (`/doctor-prep`), Period Emergency Kit (`/emergency-kit`), Situation Emergency Checklists (`/emergency-checklist`)

---

## Project Structure

```text
cyclecare/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── cycleController.js
│   │   ├── journalController.js
│   │   ├── reminderController.js
│   │   ├── symptomController.js
│   │   └── wellnessController.js
│   ├── middleware/
│   │   └── auth.js
│   ├── models/
│   │   ├── Cycle.js
│   │   ├── Journal.js
│   │   ├── Reminder.js
│   │   ├── Symptom.js
│   │   ├── User.js
│   │   └── Wellness.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── cycles.js
│   │   ├── journals.js
│   │   ├── reminders.js
│   │   ├── symptoms.js
│   │   └── wellness.js
│   └── server.js
├── frontend/
│   ├── assets/
│   │   └── illustrations/
│   ├── css/
│   │   ├── style.css
│   │   └── dashboard.css
│   ├── js/
│   │   ├── app.js
│   │   └── auth.js
│   ├── pages/
│   │   └── (29 HTML pages including about, privacy, 404, and 27 dashboard pages)
│   ├── index.html
│   ├── login.html
│   └── register.html
├── .env
├── .gitignore
├── package.json
└── README.md
```

---

## Database Setup (MongoDB Atlas)

1. Create a free cluster at [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user with read/write permissions.
3. Whitelist your IP address (or `0.0.0.0/0` for development) under **Network Access**.
4. Copy your connection string (`mongodb+srv://...`) and paste it into `.env`:

```env
PORT=3000
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/cyclecare?retryWrites=true&w=majority
JWT_SECRET=replace_with_a_long_random_secret_string
JWT_EXPIRES_IN=7d
NODE_ENV=development
```

*(You can also point `MONGODB_URI` to a local MongoDB instance such as `mongodb://127.0.0.1:27017/cyclecare`.)*

---

## Installation & Running Locally

```bash
# 1. Install dependencies
npm install

# 2. Configure .env with your MongoDB URI and JWT_SECRET

# 3. Start the server
npm start

# Or with auto-reload in development:
npm run dev
```

Visit **http://localhost:3000** in your browser.

---

## Security & Privacy Notes

- Passwords are hashed using **bcrypt** before storage.
- Authentication uses **JWT tokens stored in `httpOnly` cookies** (`sameSite: 'lax'`, `secure: true` in production) instead of `localStorage`.
- All API endpoints (except auth register/login/logout) require valid authentication middleware, and all queries filter strictly by `req.userId`.
- Rate limiting and `helmet` HTTP headers are enabled in `backend/server.js`.
- Cycle predictions and health insights include clear uncertainty notes and medical disclaimers; CycleCare is a personal wellness tracker, not a clinical diagnostic tool.

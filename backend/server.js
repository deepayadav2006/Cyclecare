const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const express = require('express');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const connectDB = require('./config/db');
const { getJwtSecret } = require('./config/jwt');

const app = express();
const PORT = process.env.PORT || 3000;

// Validate JWT secret config (falls back safely without crashing)
getJwtSecret();

// Security & CORS middleware
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false
}));
app.use(cors({
  origin: true,
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  message: { error: 'Too many requests, please try again later.' }
});
app.use('/api/', limiter);

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { error: 'Too many login attempts, please try again later.' }
});
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);

// Body parsing
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));
app.use(cookieParser());

// Basic NoSQL operator key sanitization
function stripDangerousKeys(obj) {
  if (!obj || typeof obj !== 'object') return;
  if (Array.isArray(obj)) {
    obj.forEach(stripDangerousKeys);
    return;
  }
  Object.keys(obj).forEach((key) => {
    if (key.startsWith('$') || key.includes('.')) {
      delete obj[key];
    } else {
      stripDangerousKeys(obj[key]);
    }
  });
}
app.use((req, res, next) => {
  stripDangerousKeys(req.body);
  stripDangerousKeys(req.query);
  stripDangerousKeys(req.params);
  next();
});

// Serve frontend static files
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// API Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/cycles', require('./routes/cycles'));
app.use('/api/symptoms', require('./routes/symptoms'));
app.use('/api/journals', require('./routes/journals'));
app.use('/api/wellness', require('./routes/wellness'));
app.use('/api/reminders', require('./routes/reminders'));

// Serve frontend pages
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'index.html'));
});

app.get(['/login', '/login.html'], (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'login.html'));
});

app.get(['/register', '/register.html'], (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'register.html'));
});

app.get('/about', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'pages', 'about.html'));
});

app.get('/privacy', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'pages', 'privacy.html'));
});

// All dashboard pages
const dashboardPages = [
  'dashboard', 'tracker', 'calendar', 'phases', 'symptoms',
  'bodymap', 'painsos', 'exercises', 'nutrition', 'meals',
  'hydration', 'sleep', 'mood', 'emergency-kit', 'journal',
  'report', 'education', 'pcos', 'products', 'care-routine',
  'reminders', 'cycle-story', 'quiz', 'doctor-prep',
  'emergency-checklist', 'insights', 'selfcare'
];

dashboardPages.forEach(page => {
  app.get([`/${page}`, `/${page}.html`], (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'frontend', 'pages', `${page}.html`));
  });
});

app.get(['/about.html', '/privacy.html'], (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'pages', req.path.slice(1)));
});

// 404 handler
app.use((req, res) => {
  res.status(404).sendFile(path.join(__dirname, '..', 'frontend', 'pages', '404.html'));
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Server error:', err.message);
  res.status(500).json({ error: 'An internal server error occurred.' });
});

if (require.main === module) {
  connectDB().then(() => {
    app.listen(PORT, () => {
      console.log(`CycleCare server running on http://localhost:${PORT}`);
    });
  });
} else {
  connectDB();
}

module.exports = app;

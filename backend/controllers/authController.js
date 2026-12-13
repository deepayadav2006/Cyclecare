const User = require('../models/User');
const jwt = require('jsonwebtoken');
const validator = require('validator');
const { getJwtSecret, getCookieOptions } = require('../config/jwt');

const generateToken = (userId) => {
  return jwt.sign({ userId }, getJwtSecret(), {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  });
};

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

exports.register = async (req, res) => {
  try {
    const { name, email, password, confirmPassword, dateOfBirth, cycleLength, periodLength } = req.body;

    if (typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({ error: 'Name is required.' });
    }
    const cleanName = name.trim();
    if (cleanName.length < 2) {
      return res.status(400).json({ error: 'Name must be at least 2 characters.' });
    }
    if (typeof email !== 'string' || !email.trim() || !validator.isEmail(email.trim())) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }
    if (confirmPassword !== undefined && password !== confirmPassword) {
      return res.status(400).json({ error: 'Passwords do not match.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({
      email: { $regex: new RegExp(`^${escapeRegExp(normalizedEmail)}$`, 'i') }
    });
    if (existingUser) {
      return res.status(409).json({
        error: 'An account with this email already exists.',
        code: 'USER_EXISTS'
      });
    }

    let parsedDob;
    if (dateOfBirth) {
      const dob = new Date(dateOfBirth);
      if (isNaN(dob.getTime())) {
        return res.status(400).json({ error: 'Please enter a valid date of birth.' });
      }
      parsedDob = dob;
    }

    const parsedCycleLen = parseInt(cycleLength, 10);
    const parsedPeriodLen = parseInt(periodLength, 10);

    const user = new User({
      name: validator.escape(cleanName),
      email: normalizedEmail,
      password,
      dateOfBirth: parsedDob,
      cycleLength: Number.isFinite(parsedCycleLen) ? Math.min(45, Math.max(20, parsedCycleLen)) : 28,
      periodLength: Number.isFinite(parsedPeriodLen) ? Math.min(10, Math.max(1, parsedPeriodLen)) : 5
    });
    await user.save();

    res.clearCookie('token', getCookieOptions(req));

    res.status(201).json({
      message: 'Registration successful! Please log in.',
      user: { id: user._id, name: user.name, email: user.email }
    });
  } catch (error) {
    console.error('Register error:', error);
    if (error.code === 11000) {
      return res.status(409).json({
        error: 'An account with this email already exists.',
        code: 'USER_EXISTS'
      });
    }
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({ error: messages.join(' ') });
    }
    res.status(500).json({ error: 'Registration failed. Please try again.' });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (typeof email !== 'string' || !email.trim() || typeof password !== 'string' || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({
      email: { $regex: new RegExp(`^${escapeRegExp(normalizedEmail)}$`, 'i') }
    });
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = generateToken(user._id);
    res.cookie('token', token, getCookieOptions(req));

    res.json({
      message: 'Login successful!',
      user: { id: user._id, name: user.name, email: user.email }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed. Please try again.' });
  }
};

exports.logout = async (req, res) => {
  res.clearCookie('token', getCookieOptions(req));
  res.json({ message: 'Logged out successfully.' });
};

exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    if (!user) return res.status(404).json({ error: 'User not found.' });
    res.json({ user });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch profile.' });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const { name, cycleLength, periodLength, dateOfBirth } = req.body;
    const updates = {};
    if (typeof name === 'string' && name.trim()) updates.name = validator.escape(name.trim());
    if (cycleLength) {
      const cl = parseInt(cycleLength, 10);
      if (Number.isFinite(cl)) updates.cycleLength = Math.min(45, Math.max(20, cl));
    }
    if (periodLength) {
      const pl = parseInt(periodLength, 10);
      if (Number.isFinite(pl)) updates.periodLength = Math.min(10, Math.max(1, pl));
    }
    if (dateOfBirth) {
      const dob = new Date(dateOfBirth);
      if (!isNaN(dob.getTime())) updates.dateOfBirth = dob;
    }

    const user = await User.findByIdAndUpdate(req.userId, updates, { new: true, runValidators: true }).select('-password');
    res.json({ message: 'Profile updated.', user });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update profile.' });
  }
};

exports.checkAuth = async (req, res) => {
  try {
    const token = req.cookies && req.cookies.token;
    if (!token) {
      return res.json({ authenticated: false, user: null });
    }
    const decoded = jwt.verify(token, getJwtSecret());
    const user = await User.findById(decoded.userId).select('-password');
    if (!user) {
      res.clearCookie('token', getCookieOptions(req));
      return res.json({ authenticated: false, user: null });
    }
    return res.json({
      authenticated: true,
      user: { id: user._id, name: user.name, email: user.email }
    });
  } catch (error) {
    if (req.cookies && req.cookies.token) {
      res.clearCookie('token', getCookieOptions(req));
    }
    return res.json({ authenticated: false, user: null });
  }
};

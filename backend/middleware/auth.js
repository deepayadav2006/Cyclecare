const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { getJwtSecret, getCookieOptions } = require('../config/jwt');

const auth = async (req, res, next) => {
  try {
    const token = req.cookies && req.cookies.token;
    if (!token) {
      return res.status(401).json({ error: 'Authentication required. Please log in.' });
    }
    const decoded = jwt.verify(token, getJwtSecret());
    const user = await User.findById(decoded.userId).select('-password');
    if (!user) {
      res.clearCookie('token', getCookieOptions(req));
      return res.status(401).json({ error: 'User not found. Please log in again.' });
    }
    req.user = user;
    req.userId = user._id;
    next();
  } catch (error) {
    res.clearCookie('token', getCookieOptions(req));
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Session expired. Please log in again.' });
    }
    return res.status(401).json({ error: 'Invalid session. Please log in again.' });
  }
};

module.exports = auth;

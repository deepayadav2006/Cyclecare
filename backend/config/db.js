const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

const connectDB = async () => {
  const uri = (process.env.MONGODB_URI && process.env.MONGODB_URI.trim()) || 'mongodb://localhost:27017/cyclecare';
  try {
    const options = uri.includes('localhost') ? { family: 4 } : {};
    const conn = await mongoose.connect(uri, options);
    console.log(`MongoDB Connected: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;

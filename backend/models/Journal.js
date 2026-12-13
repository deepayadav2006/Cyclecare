const mongoose = require('mongoose');

const journalSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  date: {
    type: Date,
    required: true,
    default: Date.now
  },
  title: {
    type: String,
    maxlength: 200,
    default: ''
  },
  content: {
    type: String,
    required: [true, 'Journal content is required'],
    maxlength: 5000
  },
  mood: {
    type: String,
    enum: ['happy', 'calm', 'anxious', 'sad', 'irritable', 'energetic', 'tired', 'neutral', ''],
    default: ''
  },
  tags: [{
    type: String,
    maxlength: 50
  }],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

journalSchema.pre('save', function() {
  this.updatedAt = Date.now();
});

journalSchema.index({ userId: 1, date: -1 });

module.exports = mongoose.model('Journal', journalSchema);

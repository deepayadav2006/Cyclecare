const mongoose = require('mongoose');

const cycleSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  startDate: {
    type: Date,
    required: [true, 'Start date is required']
  },
  endDate: {
    type: Date
  },
  flowLevel: {
    type: String,
    enum: ['light', 'medium', 'heavy', 'spotting'],
    default: 'medium'
  },
  cycleLength: {
    type: Number
  },
  periodLength: {
    type: Number
  },
  notes: {
    type: String,
    maxlength: 1000
  },
  symptoms: [{
    type: String
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

cycleSchema.index({ userId: 1, startDate: -1 });

module.exports = mongoose.model('Cycle', cycleSchema);

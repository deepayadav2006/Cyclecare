const mongoose = require('mongoose');

const symptomSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  date: {
    type: Date,
    required: [true, 'Date is required'],
    default: Date.now
  },
  symptoms: [{
    name: {
      type: String,
      required: true
    },
    severity: {
      type: Number,
      min: 1,
      max: 5,
      default: 3
    }
  }],
  bodyArea: {
    type: String,
    enum: ['lower-abdomen', 'upper-abdomen', 'lower-back', 'head', 'breasts', 'legs', 'other', '']
  },
  mood: {
    type: String,
    enum: ['happy', 'calm', 'anxious', 'sad', 'irritable', 'energetic', 'tired', 'neutral', '']
  },
  flow: {
    type: String,
    enum: ['none', 'spotting', 'light', 'medium', 'heavy', '']
  },
  notes: {
    type: String,
    maxlength: 2000
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

symptomSchema.index({ userId: 1, date: -1 });

module.exports = mongoose.model('Symptom', symptomSchema);

const mongoose = require('mongoose');

const wellnessSchema = new mongoose.Schema({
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
  type: {
    type: String,
    enum: ['hydration', 'sleep', 'mood', 'exercise', 'meal', 'selfcare', 'checklist'],
    required: true
  },
  checklistKey: {
    type: String,
    trim: true,
    maxlength: 100
  },
  // Hydration
  waterIntake: {
    type: Number,
    default: 0
  },
  waterGoal: {
    type: Number,
    default: 2000
  },
  // Sleep
  sleepHours: {
    type: Number,
    min: 0,
    max: 24
  },
  sleepQuality: {
    type: String,
    enum: ['poor', 'fair', 'good', 'excellent', '']
  },
  sleepNotes: {
    type: String,
    maxlength: 500
  },
  bedtime: String,
  wakeTime: String,
  // Mood
  mood: {
    type: String,
    enum: ['happy', 'calm', 'anxious', 'sad', 'irritable', 'energetic', 'tired', 'neutral', '']
  },
  moodNotes: {
    type: String,
    maxlength: 500
  },
  // Exercise
  exerciseName: String,
  exerciseDuration: Number,
  exerciseCompleted: {
    type: Boolean,
    default: false
  },
  // Checklist items (for emergency kit, care routines)
  checklistItems: [{
    name: String,
    checked: {
      type: Boolean,
      default: false
    }
  }],
  // General notes
  notes: {
    type: String,
    maxlength: 2000
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

wellnessSchema.index({ userId: 1, date: -1, type: 1 });

module.exports = mongoose.model('Wellness', wellnessSchema);

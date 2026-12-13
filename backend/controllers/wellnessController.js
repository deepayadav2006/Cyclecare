const Wellness = require('../models/Wellness');

// --- Hydration ---
exports.getHydration = async (req, res) => {
  try {
    const { date } = req.query;
    const targetDate = date ? new Date(date) : new Date();
    const startOfDay = new Date(targetDate); startOfDay.setHours(0,0,0,0);
    const endOfDay = new Date(targetDate); endOfDay.setHours(23,59,59,999);

    let record = await Wellness.findOne({
      userId: req.userId, type: 'hydration',
      date: { $gte: startOfDay, $lte: endOfDay }
    });
    if (!record) {
      const latestGoal = await Wellness.findOne({
        userId: req.userId, type: 'hydration', waterGoal: { $gt: 0 }
      }).sort({ date: -1 });
      record = { waterIntake: 0, waterGoal: latestGoal ? latestGoal.waterGoal : 2000, date: targetDate };
    }
    res.json({ hydration: record });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch hydration data.' });
  }
};

exports.getHydrationHistory = async (req, res) => {
  try {
    const records = await Wellness.find({ userId: req.userId, type: 'hydration' })
      .sort({ date: -1 }).limit(parseInt(req.query.limit) || 14);
    res.json({ history: records });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch hydration history.' });
  }
};

exports.updateHydration = async (req, res) => {
  try {
    const { amount, goal, date } = req.body;
    const targetDate = date ? new Date(date) : new Date();
    const startOfDay = new Date(targetDate); startOfDay.setHours(0,0,0,0);
    const endOfDay = new Date(targetDate); endOfDay.setHours(23,59,59,999);

    let record = await Wellness.findOne({
      userId: req.userId, type: 'hydration',
      date: { $gte: startOfDay, $lte: endOfDay }
    });

    if (record) {
      if (amount !== undefined) record.waterIntake = Math.max(0, record.waterIntake + parseInt(amount));
      if (goal !== undefined) record.waterGoal = Math.min(10000, Math.max(500, parseInt(goal)));
      await record.save();
    } else {
      const latestGoal = await Wellness.findOne({
        userId: req.userId, type: 'hydration', waterGoal: { $gt: 0 }
      }).sort({ date: -1 });
      record = new Wellness({
        userId: req.userId, type: 'hydration',
        date: startOfDay,
        waterIntake: Math.max(0, parseInt(amount) || 0),
        waterGoal: goal ? Math.min(10000, Math.max(500, parseInt(goal))) : (latestGoal ? latestGoal.waterGoal : 2000)
      });
      await record.save();
    }
    res.json({ message: 'Hydration updated.', hydration: record });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update hydration.' });
  }
};

// --- Sleep ---
exports.addSleep = async (req, res) => {
  try {
    const { date, sleepHours, sleepQuality, sleepNotes, bedtime, wakeTime } = req.body;
    const hours = Number(sleepHours);
    if (!Number.isFinite(hours) || hours < 0 || hours > 24) {
      return res.status(400).json({ error: 'Please enter valid sleep hours between 0 and 24.' });
    }
    const record = new Wellness({
      userId: req.userId, type: 'sleep',
      date: date ? new Date(date) : new Date(),
      sleepHours: hours, sleepQuality: sleepQuality || '', sleepNotes: sleepNotes || '',
      bedtime: bedtime || '', wakeTime: wakeTime || ''
    });
    await record.save();
    res.status(201).json({ message: 'Sleep recorded.', sleep: record });
  } catch (error) {
    console.error('Add sleep error:', error);
    res.status(500).json({ error: 'Failed to save sleep data.' });
  }
};

exports.getSleep = async (req, res) => {
  try {
    const records = await Wellness.find({ userId: req.userId, type: 'sleep' })
      .sort({ date: -1 }).limit(parseInt(req.query.limit) || 30);
    res.json({ sleep: records });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch sleep data.' });
  }
};

exports.deleteSleep = async (req, res) => {
  try {
    const record = await Wellness.findOneAndDelete({ _id: req.params.id, userId: req.userId, type: 'sleep' });
    if (!record) return res.status(404).json({ error: 'Sleep record not found.' });
    res.json({ message: 'Sleep record deleted.' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete sleep record.' });
  }
};

// --- Mood ---
exports.addMood = async (req, res) => {
  try {
    const { date, mood, moodNotes } = req.body;
    if (!mood) return res.status(400).json({ error: 'Mood is required.' });
    const record = new Wellness({
      userId: req.userId, type: 'mood',
      date: date ? new Date(date) : new Date(),
      mood, moodNotes: moodNotes || ''
    });
    await record.save();
    res.status(201).json({ message: 'Mood recorded.', mood: record });
  } catch (error) {
    res.status(500).json({ error: 'Failed to save mood.' });
  }
};

exports.getMoods = async (req, res) => {
  try {
    const records = await Wellness.find({ userId: req.userId, type: 'mood' })
      .sort({ date: -1 }).limit(parseInt(req.query.limit) || 30);
    res.json({ moods: records });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch mood data.' });
  }
};

exports.deleteMood = async (req, res) => {
  try {
    const record = await Wellness.findOneAndDelete({ _id: req.params.id, userId: req.userId, type: 'mood' });
    if (!record) return res.status(404).json({ error: 'Mood record not found.' });
    res.json({ message: 'Mood record deleted.' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete mood record.' });
  }
};

// --- Exercise ---
exports.logExercise = async (req, res) => {
  try {
    const { date, exerciseName, exerciseDuration, notes } = req.body;
    const record = new Wellness({
      userId: req.userId, type: 'exercise',
      date: date ? new Date(date) : new Date(),
      exerciseName, exerciseDuration: parseInt(exerciseDuration) || 0,
      exerciseCompleted: true, notes: notes || ''
    });
    await record.save();
    res.status(201).json({ message: 'Exercise logged.', exercise: record });
  } catch (error) {
    res.status(500).json({ error: 'Failed to log exercise.' });
  }
};

exports.getExercises = async (req, res) => {
  try {
    const records = await Wellness.find({ userId: req.userId, type: 'exercise' })
      .sort({ date: -1 }).limit(parseInt(req.query.limit) || 30);
    res.json({ exercises: records });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch exercise data.' });
  }
};

// --- Checklist (Emergency Kit, Routines, Prep) ---
exports.saveChecklist = async (req, res) => {
  try {
    const { type, checklistItems, notes } = req.body;
    const key = (type || 'selfcare').toString().trim();
    const record = await Wellness.findOneAndUpdate(
      { userId: req.userId, type: 'checklist', checklistKey: key },
      { type: 'checklist', checklistKey: key, checklistItems, notes: notes || '', date: new Date() },
      { new: true, upsert: true, runValidators: true }
    );
    res.json({ message: 'Checklist saved.', checklist: record });
  } catch (error) {
    res.status(500).json({ error: 'Failed to save checklist.' });
  }
};

exports.getChecklist = async (req, res) => {
  try {
    const key = (req.query.type || 'selfcare').toString().trim();
    const record = await Wellness.findOne({ userId: req.userId, type: 'checklist', checklistKey: key })
      .sort({ date: -1 });
    res.json({ checklist: record });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch checklist.' });
  }
};

// --- Report ---
exports.getReport = async (req, res) => {
  try {
    const Cycle = require('../models/Cycle');
    const Symptom = require('../models/Symptom');
    const Journal = require('../models/Journal');

    const cycles = await Cycle.find({ userId: req.userId }).sort({ startDate: -1 }).limit(12);
    const symptoms = await Symptom.find({ userId: req.userId }).sort({ date: -1 }).limit(100);
    const moods = await Wellness.find({ userId: req.userId, type: 'mood' }).sort({ date: -1 }).limit(60);
    const journals = await Journal.find({ userId: req.userId }).sort({ date: -1 }).limit(20);
    const sleepData = await Wellness.find({ userId: req.userId, type: 'sleep' }).sort({ date: -1 }).limit(30);
    const hydrationData = await Wellness.find({ userId: req.userId, type: 'hydration' }).sort({ date: -1 }).limit(30);

    const cycleLengths = cycles.filter(c => c.cycleLength).map(c => c.cycleLength);
    const avgCycleLength = cycleLengths.length > 0
      ? Math.round(cycleLengths.reduce((a, b) => a + b, 0) / cycleLengths.length)
      : null;

    const symptomFrequency = {};
    symptoms.forEach(s => {
      s.symptoms.forEach(sym => {
        symptomFrequency[sym.name] = (symptomFrequency[sym.name] || 0) + 1;
      });
    });

    const moodFrequency = {};
    moods.forEach(m => {
      if (m.mood) moodFrequency[m.mood] = (moodFrequency[m.mood] || 0) + 1;
    });

    res.json({
      report: {
        cycles, cycleLengths, avgCycleLength,
        symptoms, symptomFrequency,
        moods, moodFrequency,
        journals, sleepData, hydrationData,
        generatedAt: new Date()
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate report.' });
  }
};

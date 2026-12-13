const Cycle = require('../models/Cycle');
const User = require('../models/User');
const mongoose = require('mongoose');

exports.addCycle = async (req, res) => {
  try {
    const { startDate, endDate, flowLevel, notes, symptoms } = req.body;
    if (!startDate) return res.status(400).json({ error: 'Start date is required.' });

    const start = new Date(startDate);
    if (isNaN(start.getTime())) {
      return res.status(400).json({ error: 'Please provide a valid start date.' });
    }
    const end = endDate ? new Date(endDate) : null;
    if (end && isNaN(end.getTime())) {
      return res.status(400).json({ error: 'Please provide a valid end date.' });
    }

    if (end && end < start) {
      return res.status(400).json({ error: 'End date cannot be before start date.' });
    }

    // Calculate period length
    let periodLength = null;
    if (end) {
      periodLength = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
    }

    // Calculate cycle length from the most recent previous period
    const prevCycle = await Cycle.findOne({
      userId: req.userId,
      startDate: { $lt: start }
    }).sort({ startDate: -1 });
    let cycleLength = null;
    if (prevCycle) {
      const diff = Math.round((start - prevCycle.startDate) / (1000 * 60 * 60 * 24));
      if (diff > 0 && diff <= 120) cycleLength = diff;
    }

    const cycle = new Cycle({
      userId: req.userId,
      startDate: start,
      endDate: end,
      flowLevel: flowLevel || 'medium',
      periodLength,
      cycleLength,
      notes: notes || '',
      symptoms: symptoms || []
    });
    await cycle.save();

    res.status(201).json({ message: 'Period recorded successfully.', cycle });
  } catch (error) {
    res.status(500).json({ error: 'Failed to save period data.' });
  }
};

exports.getCycles = async (req, res) => {
  try {
    const cycles = await Cycle.find({ userId: req.userId }).sort({ startDate: -1 }).limit(50);
    res.json({ cycles });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch cycle data.' });
  }
};

exports.getCycleById = async (req, res) => {
  try {
    const cycle = await Cycle.findOne({ _id: req.params.id, userId: req.userId });
    if (!cycle) return res.status(404).json({ error: 'Cycle not found.' });
    res.json({ cycle });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch cycle data.' });
  }
};

exports.updateCycle = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: 'Invalid cycle ID.' });
    }
    const existing = await Cycle.findOne({ _id: req.params.id, userId: req.userId });
    if (!existing) return res.status(404).json({ error: 'Cycle not found.' });

    const { startDate, endDate, flowLevel, notes, symptoms } = req.body;
    if (startDate !== undefined) {
      const s = new Date(startDate);
      if (isNaN(s.getTime())) return res.status(400).json({ error: 'Invalid start date.' });
      existing.startDate = s;
    }
    if (endDate !== undefined) {
      if (!endDate) {
        existing.endDate = null;
        existing.periodLength = null;
      } else {
        const e = new Date(endDate);
        if (isNaN(e.getTime())) return res.status(400).json({ error: 'Invalid end date.' });
        existing.endDate = e;
      }
    }
    if (existing.endDate && existing.endDate < existing.startDate) {
      return res.status(400).json({ error: 'End date cannot be before start date.' });
    }
    if (existing.endDate) {
      existing.periodLength = Math.ceil((existing.endDate - existing.startDate) / (1000 * 60 * 60 * 24)) + 1;
    }
    if (flowLevel) existing.flowLevel = flowLevel;
    if (notes !== undefined) existing.notes = notes;
    if (Array.isArray(symptoms)) existing.symptoms = symptoms;

    await existing.save();
    res.json({ message: 'Cycle updated.', cycle: existing });
  } catch (error) {
    console.error('Update cycle error:', error);
    res.status(500).json({ error: 'Failed to update cycle.' });
  }
};

exports.deleteCycle = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: 'Invalid cycle ID.' });
    }
    const cycle = await Cycle.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    if (!cycle) return res.status(404).json({ error: 'Cycle not found.' });
    res.json({ message: 'Cycle deleted.' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete cycle.' });
  }
};

exports.getPrediction = async (req, res) => {
  try {
    const [cycles, user] = await Promise.all([
      Cycle.find({ userId: req.userId }).sort({ startDate: -1 }).limit(6),
      User.findById(req.userId).select('cycleLength periodLength')
    ]);

    const userCycleSetting = (user && user.cycleLength) || 28;
    const userPeriodSetting = (user && user.periodLength) || 5;

    if (cycles.length === 0) {
      return res.json({
        prediction: null,
        settings: { cycleLength: userCycleSetting, periodLength: userPeriodSetting },
        message: 'No cycle data available for prediction yet. Log a period to see estimates.'
      });
    }

    // Calculate average cycle length using recorded cycles or user setting fallback
    const cycleLengths = cycles.filter(c => c.cycleLength && c.cycleLength > 0).map(c => c.cycleLength);
    let avgCycleLength = userCycleSetting;
    if (cycleLengths.length > 0) {
      avgCycleLength = Math.round(cycleLengths.reduce((a, b) => a + b, 0) / cycleLengths.length);
    }

    const lastCycle = cycles[0];
    const nextPeriodDate = new Date(lastCycle.startDate);
    nextPeriodDate.setDate(nextPeriodDate.getDate() + avgCycleLength);

    // Date-only UTC difference so Cycle Day 1 is the period start date
    const now = new Date();
    const todayUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
    const lastStart = new Date(lastCycle.startDate);
    const startUtc = Date.UTC(lastStart.getUTCFullYear(), lastStart.getUTCMonth(), lastStart.getUTCDate());
    const currentCycleDay = Math.max(1, Math.floor((todayUtc - startUtc) / (1000 * 60 * 60 * 24)) + 1);

    // Average period length
    const periodLengths = cycles.filter(c => c.periodLength && c.periodLength > 0).map(c => c.periodLength);
    let avgPeriodLength = userPeriodSetting;
    if (periodLengths.length > 0) {
      avgPeriodLength = Math.round(periodLengths.reduce((a, b) => a + b, 0) / periodLengths.length);
    }

    // Determine current phase (approximate)
    const dayInCycle = ((currentCycleDay - 1) % avgCycleLength) + 1;
    let currentPhase = 'follicular';
    if (dayInCycle <= avgPeriodLength) {
      currentPhase = 'menstrual';
    } else if (dayInCycle <= Math.round(avgCycleLength * 0.45)) {
      currentPhase = 'follicular';
    } else if (dayInCycle <= Math.round(avgCycleLength * 0.55)) {
      currentPhase = 'ovulation';
    } else {
      currentPhase = 'luteal';
    }

    res.json({
      prediction: {
        nextPeriodDate,
        avgCycleLength,
        avgPeriodLength,
        currentCycleDay,
        currentPhase,
        lastPeriodStart: lastCycle.startDate,
        lastPeriodEnd: lastCycle.endDate,
        confidence: cycleLengths.length >= 3 ? 'moderate' : 'low'
      },
      settings: { cycleLength: userCycleSetting, periodLength: userPeriodSetting },
      message: 'This is an estimate based on your recorded data. Actual cycles naturally vary.'
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate prediction.' });
  }
};

const Symptom = require('../models/Symptom');
const mongoose = require('mongoose');

exports.addSymptom = async (req, res) => {
  try {
    const { date, symptoms, bodyArea, mood, flow, notes } = req.body;
    if (!Array.isArray(symptoms) || symptoms.length === 0) {
      return res.status(400).json({ error: 'At least one symptom is required.' });
    }
    const parsedDate = date ? new Date(date) : new Date();
    if (isNaN(parsedDate.getTime())) {
      return res.status(400).json({ error: 'Please provide a valid date.' });
    }

    const symptom = new Symptom({
      userId: req.userId,
      date: parsedDate,
      symptoms,
      bodyArea: bodyArea || '',
      mood: mood || '',
      flow: flow || '',
      notes: notes || ''
    });
    await symptom.save();
    res.status(201).json({ message: 'Symptoms recorded.', symptom });
  } catch (error) {
    console.error('Add symptom error:', error);
    res.status(500).json({ error: 'Failed to save symptoms.' });
  }
};

exports.getSymptoms = async (req, res) => {
  try {
    const { startDate, endDate, bodyArea, limit } = req.query;
    const query = { userId: req.userId };
    if (bodyArea) {
      query.bodyArea = bodyArea;
    }
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }
    const symptoms = await Symptom.find(query).sort({ date: -1 }).limit(parseInt(limit) || 100);
    res.json({ symptoms });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch symptoms.' });
  }
};

exports.getSymptomById = async (req, res) => {
  try {
    const symptom = await Symptom.findOne({ _id: req.params.id, userId: req.userId });
    if (!symptom) return res.status(404).json({ error: 'Symptom entry not found.' });
    res.json({ symptom });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch symptom.' });
  }
};

exports.updateSymptom = async (req, res) => {
  try {
    const { date, symptoms, bodyArea, mood, flow, notes } = req.body;
    const updates = {};
    if (date) updates.date = new Date(date);
    if (symptoms) updates.symptoms = symptoms;
    if (bodyArea !== undefined) updates.bodyArea = bodyArea;
    if (mood !== undefined) updates.mood = mood;
    if (flow !== undefined) updates.flow = flow;
    if (notes !== undefined) updates.notes = notes;

    const symptom = await Symptom.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      updates,
      { new: true, runValidators: true }
    );
    if (!symptom) return res.status(404).json({ error: 'Symptom entry not found.' });
    res.json({ message: 'Symptoms updated.', symptom });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update symptoms.' });
  }
};

exports.deleteSymptom = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: 'Invalid symptom ID.' });
    }
    const symptom = await Symptom.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    if (!symptom) return res.status(404).json({ error: 'Symptom entry not found.' });
    res.json({ message: 'Symptom entry deleted.' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete symptom.' });
  }
};

exports.getSymptomStats = async (req, res) => {
  try {
    const symptoms = await Symptom.find({ userId: req.userId }).sort({ date: -1 }).limit(200);
    const symptomCounts = {};
    const moodCounts = {};
    symptoms.forEach(entry => {
      entry.symptoms.forEach(s => {
        symptomCounts[s.name] = (symptomCounts[s.name] || 0) + 1;
      });
      if (entry.mood) {
        moodCounts[entry.mood] = (moodCounts[entry.mood] || 0) + 1;
      }
    });
    res.json({ symptomCounts, moodCounts, totalEntries: symptoms.length });
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate symptom stats.' });
  }
};

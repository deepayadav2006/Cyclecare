const Journal = require('../models/Journal');
const mongoose = require('mongoose');

exports.addEntry = async (req, res) => {
  try {
    const { date, title, content, mood, tags } = req.body;
    if (typeof content !== 'string' || !content.trim()) {
      return res.status(400).json({ error: 'Journal content is required.' });
    }
    const parsedDate = date ? new Date(date) : new Date();
    if (isNaN(parsedDate.getTime())) {
      return res.status(400).json({ error: 'Please provide a valid date.' });
    }

    const entry = new Journal({
      userId: req.userId,
      date: parsedDate,
      title: typeof title === 'string' ? title.trim() : '',
      content: content.trim(),
      mood: mood || '',
      tags: Array.isArray(tags) ? tags : []
    });
    await entry.save();
    res.status(201).json({ message: 'Journal entry saved.', entry });
  } catch (error) {
    console.error('Add journal error:', error);
    res.status(500).json({ error: 'Failed to save journal entry.' });
  }
};

exports.getEntries = async (req, res) => {
  try {
    const { limit, page } = req.query;
    const pageNum = parseInt(page) || 1;
    const perPage = parseInt(limit) || 20;
    const skip = (pageNum - 1) * perPage;

    const entries = await Journal.find({ userId: req.userId })
      .sort({ date: -1 })
      .skip(skip)
      .limit(perPage);
    const total = await Journal.countDocuments({ userId: req.userId });

    res.json({ entries, total, page: pageNum, pages: Math.ceil(total / perPage) });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch journal entries.' });
  }
};

exports.getEntryById = async (req, res) => {
  try {
    const entry = await Journal.findOne({ _id: req.params.id, userId: req.userId });
    if (!entry) return res.status(404).json({ error: 'Journal entry not found.' });
    res.json({ entry });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch journal entry.' });
  }
};

exports.updateEntry = async (req, res) => {
  try {
    const { title, content, mood, tags, date } = req.body;
    const updates = { updatedAt: Date.now() };
    if (title !== undefined) updates.title = title;
    if (content !== undefined) updates.content = content;
    if (mood !== undefined) updates.mood = mood;
    if (tags !== undefined) updates.tags = tags;
    if (date) updates.date = new Date(date);

    const entry = await Journal.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      updates,
      { new: true, runValidators: true }
    );
    if (!entry) return res.status(404).json({ error: 'Journal entry not found.' });
    res.json({ message: 'Journal entry updated.', entry });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update journal entry.' });
  }
};

exports.deleteEntry = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: 'Invalid journal ID.' });
    }
    const entry = await Journal.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    if (!entry) return res.status(404).json({ error: 'Journal entry not found.' });
    res.json({ message: 'Journal entry deleted.' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete journal entry.' });
  }
};

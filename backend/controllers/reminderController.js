const Reminder = require('../models/Reminder');
const mongoose = require('mongoose');

exports.addReminder = async (req, res) => {
  try {
    const { title, category, date, time, recurring, recurringInterval, notes } = req.body;
    if (typeof title !== 'string' || !title.trim() || !date) {
      return res.status(400).json({ error: 'Title and date are required.' });
    }
    const parsedDate = new Date(date);
    if (isNaN(parsedDate.getTime())) {
      return res.status(400).json({ error: 'Please provide a valid date.' });
    }

    const reminder = new Reminder({
      userId: req.userId,
      title: title.trim(), category: category || 'other',
      date: parsedDate, time: time || '',
      recurring: Boolean(recurring),
      recurringInterval: recurringInterval || '',
      notes: notes || ''
    });
    await reminder.save();
    res.status(201).json({ message: 'Reminder created.', reminder });
  } catch (error) {
    console.error('Add reminder error:', error);
    res.status(500).json({ error: 'Failed to create reminder.' });
  }
};

exports.getReminders = async (req, res) => {
  try {
    const reminders = await Reminder.find({ userId: req.userId }).sort({ date: 1 });
    res.json({ reminders });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch reminders.' });
  }
};

exports.updateReminder = async (req, res) => {
  try {
    const { title, category, date, time, recurring, recurringInterval, completed, notes } = req.body;
    const updates = {};
    if (title !== undefined) updates.title = title;
    if (category !== undefined) updates.category = category;
    if (date) updates.date = new Date(date);
    if (time !== undefined) updates.time = time;
    if (recurring !== undefined) updates.recurring = recurring;
    if (recurringInterval !== undefined) updates.recurringInterval = recurringInterval;
    if (completed !== undefined) updates.completed = completed;
    if (notes !== undefined) updates.notes = notes;

    const reminder = await Reminder.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      updates,
      { new: true, runValidators: true }
    );
    if (!reminder) return res.status(404).json({ error: 'Reminder not found.' });
    res.json({ message: 'Reminder updated.', reminder });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update reminder.' });
  }
};

exports.toggleReminder = async (req, res) => {
  try {
    const reminder = await Reminder.findOne({ _id: req.params.id, userId: req.userId });
    if (!reminder) return res.status(404).json({ error: 'Reminder not found.' });
    reminder.completed = !reminder.completed;
    await reminder.save();
    res.json({ message: 'Reminder toggled.', reminder });
  } catch (error) {
    res.status(500).json({ error: 'Failed to toggle reminder.' });
  }
};

exports.deleteReminder = async (req, res) => {
  try {
    const reminder = await Reminder.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    if (!reminder) return res.status(404).json({ error: 'Reminder not found.' });
    res.json({ message: 'Reminder deleted.' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete reminder.' });
  }
};

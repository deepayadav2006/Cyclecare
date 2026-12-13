const express = require('express');
const router = express.Router();
const wellnessController = require('../controllers/wellnessController');
const auth = require('../middleware/auth');

router.use(auth);

// Hydration
router.get('/hydration', wellnessController.getHydration);
router.get('/hydration/history', wellnessController.getHydrationHistory);
router.post('/hydration', wellnessController.updateHydration);

// Sleep
router.post('/sleep', wellnessController.addSleep);
router.get('/sleep', wellnessController.getSleep);
router.delete('/sleep/:id', wellnessController.deleteSleep);

// Mood
router.post('/mood', wellnessController.addMood);
router.get('/mood', wellnessController.getMoods);
router.delete('/mood/:id', wellnessController.deleteMood);

// Exercise
router.post('/exercise', wellnessController.logExercise);
router.get('/exercise', wellnessController.getExercises);

// Checklist
router.post('/checklist', wellnessController.saveChecklist);
router.get('/checklist', wellnessController.getChecklist);

// Report
router.get('/report', wellnessController.getReport);

module.exports = router;

const express = require('express');
const router = express.Router();
const symptomController = require('../controllers/symptomController');
const auth = require('../middleware/auth');

router.use(auth);
router.post('/', symptomController.addSymptom);
router.get('/', symptomController.getSymptoms);
router.get('/stats', symptomController.getSymptomStats);
router.get('/:id', symptomController.getSymptomById);
router.put('/:id', symptomController.updateSymptom);
router.delete('/:id', symptomController.deleteSymptom);

module.exports = router;

const express = require('express');
const router = express.Router();
const cycleController = require('../controllers/cycleController');
const auth = require('../middleware/auth');

router.use(auth);
router.post('/', cycleController.addCycle);
router.get('/', cycleController.getCycles);
router.get('/prediction', cycleController.getPrediction);
router.get('/:id', cycleController.getCycleById);
router.put('/:id', cycleController.updateCycle);
router.delete('/:id', cycleController.deleteCycle);

module.exports = router;

const express = require('express');
const router = express.Router();
const actuatorController = require('../controllers/actuatorController');

// Get all actuators states
router.get('/', actuatorController.getActuators);

// Update actuator state (manual control)
router.post('/', actuatorController.updateActuator);

module.exports = router;
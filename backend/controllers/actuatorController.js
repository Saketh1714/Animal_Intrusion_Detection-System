const Actuator = require('../models/Actuator');
const Sensor = require('../models/Sensor');

// Auto-update actuators based on sensor readings
async function autoUpdateActuators(sensorData) {
    try {
        const { vibration, ultrasonic, vibrationThreshold, ultrasonicThreshold } = sensorData;

        // Check if thresholds are exceeded
        const vibrationExceeded = vibration > vibrationThreshold;
        const ultrasonicExceeded = ultrasonic < ultrasonicThreshold && ultrasonic > 0;

        const shouldActivate = vibrationExceeded || ultrasonicExceeded;

        console.log(`🔍 Auto-Actuator Check: vibration=${vibration}/${vibrationThreshold}, ultrasonic=${ultrasonic}/${ultrasonicThreshold}, activate=${shouldActivate}`);

        // Update speaker actuator
        let speaker = await Actuator.findOne({ name: 'speaker' });
        if (!speaker) {
            speaker = await Actuator.create({ name: 'speaker', active: shouldActivate, mode: 'auto' });
        } else if (speaker.mode === 'auto') {
            const wasActive = speaker.active;
            speaker.active = shouldActivate;
            if (shouldActivate) {
                speaker.last_activated = new Date();
            }
            await speaker.save();

            if (wasActive !== shouldActivate) {
                console.log(`🔊 Speaker auto-updated: ${wasActive ? 'ON' : 'OFF'} → ${shouldActivate ? 'ON' : 'OFF'}`);
            }
        }

        // Update laser actuator
        let laser = await Actuator.findOne({ name: 'laser' });
        if (!laser) {
            laser = await Actuator.create({ name: 'laser', active: shouldActivate, mode: 'auto' });
        } else if (laser.mode === 'auto') {
            const wasActive = laser.active;
            laser.active = shouldActivate;
            if (shouldActivate) {
                laser.last_activated = new Date();
            }
            await laser.save();

            if (wasActive !== shouldActivate) {
                console.log(`💡 Laser auto-updated: ${wasActive ? 'ON' : 'OFF'} → ${shouldActivate ? 'ON' : 'OFF'}`);
            }
        }

        return { speaker, laser };
    } catch (error) {
        console.error('❌ Error auto-updating actuators:', error);
        throw error;
    }
}

// Get all actuators states
exports.getActuators = async (req, res) => {
    try {
        const [speaker, laser] = await Promise.all([
            Actuator.findOne({ name: 'speaker' }),
            Actuator.findOne({ name: 'laser' })
        ]);

        // Create default states
        const states = {
            speaker: {
                active: speaker?.active || false,
                mode: speaker?.mode || 'manual'
            },
            laser: {
                active: laser?.active || false,
                mode: laser?.mode || 'manual'
            }
        };

        // Create missing actuators
        const promises = [];
        if (!speaker) {
            promises.push(Actuator.create({ name: 'speaker', active: false, mode: 'manual' }));
        }
        if (!laser) {
            promises.push(Actuator.create({ name: 'laser', active: false, mode: 'manual' }));
        }
        if (promises.length > 0) {
            await Promise.all(promises);
        }

        res.json(states);
    } catch (error) {
        console.error('Error in GET /actuators:', error);
        res.status(500).json({ error: 'Failed to get actuator states' });
    }
};

// Update actuator state (manual control)
exports.updateActuator = async (req, res) => {
    try {
        const { actuator: actuatorName, active, mode } = req.body;

        if (!actuatorName || typeof active !== 'boolean' || !mode) {
            return res.status(400).json({ error: 'Invalid request body. Required: actuator (string), active (boolean), mode (string)' });
        }

        if (!['speaker', 'laser'].includes(actuatorName)) {
            return res.status(400).json({ error: 'Invalid actuator name. Must be "speaker" or "laser"' });
        }

        if (!['auto', 'manual'].includes(mode)) {
            return res.status(400).json({ error: 'Invalid mode. Must be "auto" or "manual"' });
        }

        let actuator = await Actuator.findOne({ name: actuatorName });
        if (!actuator) {
            actuator = await Actuator.create({ name: actuatorName, active, mode });
        } else {
            actuator.active = active;
            actuator.mode = mode;
            if (active) {
                actuator.last_activated = new Date();
            }
            await actuator.save();
        }

        console.log(`✅ ${actuatorName} updated: active=${active}, mode=${mode}`);

        // Get updated states for both actuators
        const [speaker, laser] = await Promise.all([
            Actuator.findOne({ name: 'speaker' }),
            Actuator.findOne({ name: 'laser' })
        ]);

        const states = {
            speaker: {
                active: speaker?.active || false,
                mode: speaker?.mode || 'manual'
            },
            laser: {
                active: laser?.active || false,
                mode: laser?.mode || 'manual'
            }
        };

        res.json(states);
    } catch (error) {
        console.error('Error in POST /actuators:', error);
        res.status(500).json({ error: 'Failed to update actuator state' });
    }
};

// Export the auto-update function for use in sensor controller
module.exports = {
    getActuators: exports.getActuators,
    updateActuator: exports.updateActuator,
    autoUpdateActuators
};

const mongoose = require('mongoose');
const Sensor = require('../models/Sensor');
const SensorSettings = require('../models/SensorSettings');
const Actuator = require('../models/Actuator');
const { autoUpdateActuators } = require('./actuatorController');
require('dotenv').config();

// Function to generate random sensor data with some realistic variations
function generateSensorData(prevData) {
    // If there's previous data, generate variations based on it
    if (prevData && typeof prevData.vibration === 'number' && typeof prevData.ultrasonic === 'number') {
        // Add random variations to previous values
        const vibrationChange = (Math.random() - 0.5) * 15; // -7.5 to +7.5
        const ultrasonicChange = (Math.random() - 0.5) * 30; // -15 to +15

        // Add occasional spikes to simulate animal activity
        const spikeChance = Math.random();
        if (spikeChance > 0.95) { // 5% chance of spike
            return {
                vibration: Math.min(100, prevData.vibration + Math.random() * 40),
                ultrasonic: Math.max(20, prevData.ultrasonic - Math.random() * 50),
            };
        }

        return {
            vibration: Math.max(0, Math.min(100, prevData.vibration + vibrationChange)),
            ultrasonic: Math.max(0, Math.min(200, prevData.ultrasonic + ultrasonicChange)),
        };
    }

    // Initial random data
    return {
        vibration: 30 + Math.random() * 20, // Base level 30-50
        ultrasonic: 80 + Math.random() * 40, // Base level 80-120
    };
}

// Store the last generated data
let currentData = generateSensorData();

// Function to generate and save new sensor data
async function generateAndSaveData() {
    try {
        // Generate new data based on previous values
        currentData = generateSensorData(currentData);
        console.log('Generated new sensor data:', currentData);

        // Save the generated data to MongoDB
        const sensorData = new Sensor({
            node_id: 1,
            vibration: Number(currentData.vibration).toFixed(2),
            ultrasonic: Number(currentData.ultrasonic).toFixed(2),
        });
        const savedData = await sensorData.save();
        console.log('Saved sensor data:', savedData);

        return currentData;
    } catch (error) {
        console.error('Error generating sensor data:', error);
        throw error;
    }
}

// Function to get current sensor data for HTTP endpoint
async function getCurrentData(req, res) {
    try {
        const [settings, latestData] = await Promise.all([
            SensorSettings.getSettings(),
            Sensor.findOne().sort({ timestamp: -1 })
        ]);

        if (!latestData) {
            return res.json({
                vibration: 0,
                ultrasonic: 0,
                vibrationThreshold: Number(settings.vibrationThreshold),
                ultrasonicThreshold: Number(settings.ultrasonicThreshold),
                actuatorStatus: false
            });
        }

        const vibration = Number(latestData.vibration);
        const ultrasonic = Number(latestData.ultrasonic);
        const vibrationThreshold = Number(settings.vibrationThreshold);
        const ultrasonicThreshold = Number(settings.ultrasonicThreshold);

        // Check if any threshold is exceeded
        const vibrationExceeded = vibration > vibrationThreshold;
        const ultrasonicExceeded = ultrasonic < ultrasonicThreshold && ultrasonic > 0;
        const thresholdExceeded = vibrationExceeded || ultrasonicExceeded;

        // ✅ AUTO-UPDATE ACTUATORS based on sensor readings
        await autoUpdateActuators({
            vibration,
            ultrasonic,
            vibrationThreshold,
            ultrasonicThreshold
        });

        res.json({
            vibration,
            ultrasonic,
            vibrationThreshold,
            ultrasonicThreshold,
            actuatorStatus: thresholdExceeded,
            thresholdExceeded: {
                vibration: vibrationExceeded,
                ultrasonic: ultrasonicExceeded
            }
        });
    } catch (error) {
        console.error('Error getting sensor data:', error);
        res.status(500).json({ error: 'Failed to get sensor data' });
    }
}

// Function to update thresholds
async function updateThresholds(req, res) {
    try {
        const { vibration, ultrasonic } = req.body;

        if (typeof vibration !== 'number' || typeof ultrasonic !== 'number') {
            return res.status(400).json({ error: 'Invalid threshold values' });
        }

        currentData = {
            ...currentData,
            vibrationThreshold: vibration,
            ultrasonicThreshold: ultrasonic
        };

        res.json(currentData);
    } catch (error) {
        console.error('Error updating thresholds:', error);
        res.status(500).json({ error: 'Failed to update thresholds' });
    }
}

module.exports = {
    getCurrentData,
    updateThresholds,
    generateAndSaveData
};
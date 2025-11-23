const express = require('express');
const router = express.Router();
const multer = require('multer');
const Sensor = require('../models/Sensor');
const SensorSettings = require('../models/SensorSettings');
const ImageDetection = require('../models/ImageDetection');
const { autoUpdateActuators } = require('../controllers/actuatorController');

// Configure multer for handling file uploads
const upload = multer({
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB limit
    }
});

// POST: Receive sensor data with image
router.post('/data', upload.single('image'), async (req, res) => {
    try {
        const { node_id, vibration, ultrasonic, classification } = req.body;

        // Validate data
        if (!node_id || vibration === undefined || ultrasonic === undefined) {
            return res.status(400).json({
                error: 'Missing required fields',
                required: ['node_id', 'vibration', 'ultrasonic']
            });
        }

        // Create new sensor data document
        const sensorData = new Sensor({
            node_id,
            vibration: parseFloat(vibration).toFixed(2),
            ultrasonic: parseFloat(ultrasonic).toFixed(2),
            image: req.file ? {
                data: req.file.buffer,
                contentType: req.file.mimetype,
                timestamp: new Date()
            } : undefined,
            classification: classification ? JSON.parse(classification) : undefined,
            timestamp: new Date()
        });

        // Save to MongoDB
        const savedData = await sensorData.save();
        const settings = await SensorSettings.getSettings();

        console.log(`✓ Data saved for Node ${node_id}:`);
        console.log(`  - Vibration: ${vibration}`);
        console.log(`  - Ultrasonic: ${ultrasonic}`);
        console.log(`  - Image: ${req.file ? 'Present' : 'Not present'}`);
        if (req.file) {
            console.log(`  - Image size: ${req.file.size} bytes`);
            console.log(`  - Image type: ${req.file.mimetype}`);
        }
        console.log(`  - Saved to MongoDB with ID: ${savedData._id}`);

        // ✅ AUTO-UPDATE ACTUATORS based on sensor readings
        await autoUpdateActuators({
            vibration: parseFloat(vibration),
            ultrasonic: parseFloat(ultrasonic),
            vibrationThreshold: settings.vibrationThreshold,
            ultrasonicThreshold: settings.ultrasonicThreshold
        });

        res.status(200).json({
            success: true,
            message: 'Data saved successfully',
            data: {
                vibration: parseFloat(savedData.vibration),
                ultrasonic: parseFloat(savedData.ultrasonic),
                timestamp: savedData.timestamp,
                vibrationThreshold: settings.vibrationThreshold,
                ultrasonicThreshold: settings.ultrasonicThreshold, hasImage: !!req.file,
                classification: savedData.classification
            }
        });
    } catch (error) {
        console.error('Error saving data:', error);
        res.status(500).json({
            error: 'Failed to save data',
            details: error.message
        });
    }
});

// GET: Get current sensor data
router.get('/current', async (req, res) => {
    try {
        console.log('Fetching current sensor data...');
        const [latestData, settings] = await Promise.all([
            Sensor.findOne().sort({ timestamp: -1 }),
            SensorSettings.getSettings()
        ]);

        console.log('Latest data:', latestData);

        // Ensure defaults if no data exists
        const response = {
            timestamp: latestData ? latestData.timestamp : new Date(),
            vibration: latestData ? Number(latestData.vibration).toFixed(2) : 0,
            ultrasonic: latestData ? Number(latestData.ultrasonic).toFixed(2) : 0,
            vibrationThreshold: Number(settings.vibrationThreshold),
            ultrasonicThreshold: Number(settings.ultrasonicThreshold),
            node_id: latestData ? latestData.node_id : 1
        };

        // Add image data if it exists
        if (latestData && latestData.image && latestData.image.data) {
            response.image = {
                data: latestData.image.data.toString('base64'),
                contentType: latestData.image.contentType,
                timestamp: latestData.image.timestamp
            };
        }

        // ✅ AUTO-UPDATE ACTUATORS based on latest sensor readings
        if (latestData) {
            await autoUpdateActuators({
                vibration: Number(latestData.vibration),
                ultrasonic: Number(latestData.ultrasonic),
                vibrationThreshold: Number(settings.vibrationThreshold),
                ultrasonicThreshold: Number(settings.ultrasonicThreshold)
            });
        }

        res.json(response);
    } catch (error) {
        console.error('Error fetching current data:', error);
        res.status(500).json({
            error: 'Failed to fetch current data',
            details: error.message
        });
    }
});

// POST: Update thresholds
router.post('/thresholds', async (req, res) => {
    try {
        const { vibration, ultrasonic } = req.body;

        if (typeof vibration !== 'number' || typeof ultrasonic !== 'number') {
            return res.status(400).json({
                error: 'Invalid threshold values',
                required: ['vibration', 'ultrasonic']
            });
        }

        // Update thresholds in settings
        const settings = await SensorSettings.getSettings();
        settings.vibrationThreshold = vibration;
        settings.ultrasonicThreshold = ultrasonic;
        settings.lastUpdated = new Date();
        await settings.save();

        // Get latest data with new settings
        const latestData = await Sensor.findOne().sort({ timestamp: -1 });

        res.json({
            vibration: latestData ? latestData.vibration : 0,
            ultrasonic: latestData ? latestData.ultrasonic : 0,
            vibrationThreshold: settings.vibrationThreshold,
            ultrasonicThreshold: settings.ultrasonicThreshold
        });
    } catch (error) {
        console.error('Error updating thresholds:', error);
        res.status(500).json({
            error: 'Failed to update thresholds',
            details: error.message
        });
    }
});

// GET: Get the latest image with classification
router.get('/latest', async (req, res) => {
    try {
        const latestData = await Sensor.findOne({ 'image.data': { $exists: true } })
            .sort({ timestamp: -1 });

        if (!latestData || !latestData.image) {
            return res.status(404).json({
                error: 'No image found'
            });
        }

        res.json({
            _id: latestData._id,
            timestamp: latestData.timestamp,
            image: {
                data: latestData.image.data.toString('base64'),
                contentType: latestData.image.contentType
            },
            classification: latestData.classification
        });
    } catch (error) {
        console.error('Error fetching last image:', error);
        res.status(500).json({
            error: 'Failed to fetch last image',
            details: error.message
        });
    }
});

// GET: Get sensor history
router.get('/history', async (req, res) => {
    try {
        console.log('Fetching sensor history...');
        const { limit = 100, imagesOnly = false } = req.query;

        // Get all sensor data without any query restrictions
        const data = await Sensor.find({})
            .sort({ timestamp: -1 })
            .limit(Number(limit))
            .lean();

        console.log('Found sensors:', data.length);

        console.log(`Found ${data.length} sensor readings`);

        const formattedData = data.map(reading => {
            console.log('Processing reading:', reading);
            return {
                id: reading._id.toString(),
                timestamp: reading.timestamp,
                vibration: parseFloat(reading.vibration || 0),
                ultrasonic: parseFloat(reading.ultrasonic || 0),
                node_id: reading.node_id || '1'
            };

            if (reading.image && reading.image.data) {
                base.image = {
                    data: reading.image.data.toString('base64'),
                    contentType: reading.image.contentType || 'image/jpeg'
                };
            }

            return base;
        });

        res.json({
            success: true,
            count: formattedData.length,
            data: formattedData
        });
    } catch (error) {
        console.error('Error fetching history:', error);
        res.status(500).json({
            error: 'Failed to fetch history',
            details: error.message
        });
    }
});

module.exports = router;
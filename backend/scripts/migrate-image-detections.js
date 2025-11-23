const mongoose = require('mongoose');
const ImageDetection = require('../models/ImageDetection');
const Sensor = require('../models/Sensor');

async function migrateImageDetections() {
    try {
        // Connect to MongoDB
        await mongoose.connect('mongodb://localhost:27017/animal_intrusion', {
            useNewUrlParser: true,
            useUnifiedTopology: true
        });

        console.log('🔄 Starting migration...');

        // Get all image detections
        const imageDetections = await ImageDetection.find();
        console.log(`📸 Found ${imageDetections.length} image detections to migrate`);

        // Migrate each image detection to a sensor record
        for (const detection of imageDetections) {
            const sensorData = new Sensor({
                node_id: detection.node_id,
                vibration: 0, // Default values since we don't have this data
                ultrasonic: 0,
                image: {
                    data: detection.image.data,
                    contentType: detection.image.contentType,
                    timestamp: detection.timestamp
                },
                classification: detection.classification,
                timestamp: detection.timestamp
            });

            await sensorData.save();
            console.log(`✅ Migrated detection from ${detection.timestamp}`);
        }

        console.log('✨ Migration completed successfully!');
        process.exit(0);
    } catch (error) {
        console.error('❌ Migration failed:', error);
        process.exit(1);
    }
}

migrateImageDetections();
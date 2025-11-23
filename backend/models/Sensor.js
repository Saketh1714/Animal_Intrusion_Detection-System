const mongoose = require('mongoose');

const sensorSchema = new mongoose.Schema({
    node_id: {
        type: String,
        required: true,
        default: '2'
    },
    vibration: {
        type: Number,
        required: true
    },
    ultrasonic: {
        type: Number,
        required: true
    },
    timestamp: {
        type: Date,
        default: Date.now
    }
});

// Create indexes for better query performance
sensorSchema.index({ node_id: 1, timestamp: -1 });

module.exports = mongoose.model('Sensor', sensorSchema);
const mongoose = require('mongoose');

const imageDetectionSchema = new mongoose.Schema({
    node_id: {
        type: String,
        required: true,
        default: '1'
    },
    image: {
        data: {
            type: Buffer,
            required: true
        },
        contentType: {
            type: String,
            default: 'image/jpeg'
        }
    },
    classification: {
        label: String,
        confidence: Number,
        class_id: Number
    },
    timestamp: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

// Ensure indexes for faster queries
imageDetectionSchema.index({ timestamp: -1 });

module.exports = mongoose.model('ImageDetection', imageDetectionSchema);
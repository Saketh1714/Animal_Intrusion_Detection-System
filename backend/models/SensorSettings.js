const mongoose = require('mongoose');

const sensorSettingsSchema = new mongoose.Schema({
    vibrationThreshold: {
        type: Number,
        default: 60,
        required: true
    },
    ultrasonicThreshold: {
        type: Number,
        default: 100,
        required: true
    },
    lastUpdated: {
        type: Date,
        default: Date.now
    }
});

// Ensure there's only one settings document
sensorSettingsSchema.statics.getSettings = async function () {
    let settings = await this.findOne();
    if (!settings) {
        settings = await this.create({});
    }
    return settings;
};

module.exports = mongoose.model('SensorSettings', sensorSettingsSchema);
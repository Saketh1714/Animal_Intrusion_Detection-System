const mongoose = require('mongoose');
const Actuator = require('./models/Actuator');
require('dotenv').config();

async function initializeActuators() {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/animal_intrusion_db');
        console.log('Connected to MongoDB');

        // Delete existing actuators
        await Actuator.deleteMany({});

        // Create initial actuators
        const actuators = await Actuator.create([
            {
                name: 'speaker',
                active: false,
                mode: 'manual'
            },
            {
                name: 'laser',
                active: false,
                mode: 'manual'
            }
        ]);

        console.log('Actuators initialized:', actuators);
        process.exit(0);
    } catch (error) {
        console.error('Error initializing actuators:', error);
        process.exit(1);
    }
}

initializeActuators();
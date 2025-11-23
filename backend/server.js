const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const authRoutes = require('./routes/auth');
const sensorRoutes = require('./routes/sensors');
const actuatorRoutes = require('./routes/actuators');
const { authenticateToken } = require('./middleware/auth');
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Serve saved images as static files
app.use('/saved_images', express.static(path.join(__dirname, '../saved_images')));

// MongoDB Connection
const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/animal_intrusion_db');
        console.log('Connected to MongoDB');
    } catch (err) {
        console.error('MongoDB connection error:', err);
        // Retry connection after 5 seconds
        setTimeout(connectDB, 5000);
    }
};

connectDB();

// Routes
app.use('/api/auth', authRoutes);
// ✅ Remove auth for ESP32 endpoints
app.use('/api/sensors', sensorRoutes);        // ESP32 can POST sensor data
app.use('/api/actuators', actuatorRoutes);    // ESP32 can GET actuator status
app.use('/api/images', authenticateToken, require('./routes/imageDetections'));

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Something went wrong!' });
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
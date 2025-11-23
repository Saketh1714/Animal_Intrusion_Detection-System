db.createCollection('users');
db.createCollection('sensors');
db.createCollection('alerts');

// Create indexes
db.users.createIndex({ email: 1 }, { unique: true });
db.sensors.createIndex({ userId: 1 });
db.alerts.createIndex({ sensorId: 1 });
db.alerts.createIndex({ createdAt: 1 });

// Create initial admin user
db.users.insertOne({
    email: 'admin@example.com',
    role: 'admin',
    createdAt: new Date()
});
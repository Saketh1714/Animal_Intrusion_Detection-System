const mongoose = require('mongoose');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/animal_intrusion_db')
    .then(async () => {
        console.log('✅ Connected to MongoDB');

        // Define the schema inline
        const imageDetectionSchema = new mongoose.Schema({
            node_id: String,
            image: {
                data: Buffer,
                contentType: String
            },
            classification: {
                label: String,
                confidence: Number
            },
            timestamp: Date
        });

        const ImageDetection = mongoose.model('ImageDetection', imageDetectionSchema, 'imagedetections');

        // Find and delete test images
        console.log('\n🔍 Finding test images...');
        const testImages = await ImageDetection.find({
            'classification.label': { $regex: /test/i }
        });

        console.log(`Found ${testImages.length} test images:`);
        testImages.forEach(img => {
            console.log(`  - ${img.classification.label} at ${img.timestamp}`);
        });

        if (testImages.length > 0) {
            console.log('\n🗑️  Deleting test images...');
            const result = await ImageDetection.deleteMany({
                'classification.label': { $regex: /test/i }
            });

            console.log(`✅ Deleted ${result.deletedCount} test images!`);
        } else {
            console.log('\n✅ No test images found - database is clean!');
        }

        // Show latest image
        const latest = await ImageDetection.findOne().sort({ timestamp: -1 });
        if (latest) {
            console.log('\n📸 Latest image in database:');
            console.log(`   Label: ${latest.classification.label}`);
            console.log(`   Time: ${latest.timestamp}`);
            console.log(`   Node: ${latest.node_id}`);
        }

        mongoose.connection.close();
        console.log('\n✅ Done! Now refresh your browser (Ctrl+F5)');
        process.exit(0);
    })
    .catch(err => {
        console.error('❌ Error:', err);
        process.exit(1);
    });

const ImageDetection = require('../models/ImageDetection');
const fs = require('fs');
const path = require('path');

// Get the most recent image detection
exports.getLatestImage = async (req, res) => {
    try {
        const latestImage = await ImageDetection.findOne()
            .sort({ timestamp: -1 })
            .limit(1);

        if (latestImage && latestImage.image && latestImage.image.data) {
            const imageData = latestImage.image.data;

            // Convert Buffer to Base64 string
            const base64Image = Buffer.from(imageData).toString('base64');

            // Send the response with base64 encoded image
            res.json({
                _id: latestImage._id,
                timestamp: latestImage.timestamp,
                node_id: latestImage.node_id || '1',
                classification: latestImage.classification || {},
                image: {
                    data: base64Image,
                    contentType: 'image/jpeg'
                }
            });
        } else {
            res.json({ message: 'No image found' });
        }
    } catch (error) {
        console.error('Error in getLatestImage:', error);
        res.status(500).json({ message: error.message });
    }
};// Create new image detection
exports.createImageDetection = async (req, res) => {
    try {
        let imageData = null;
        let classification = null;
        let timestamp = req.body.timestamp || new Date();
        let node_id = req.body.node_id || '1';

        // Handle multipart form data (from file upload)
        if (req.files && req.files.image) {
            imageData = req.files.image.data;
            classification = req.body.classification ? JSON.parse(req.body.classification) : null;
        }
        // Handle JSON format (from Raspberry Pi script with base64)
        else if (req.body.image && req.body.classification) {
            // Image comes as base64 string from Pi script
            const base64Image = req.body.image;

            // Convert base64 to Buffer
            imageData = Buffer.from(base64Image, 'base64');
            classification = req.body.classification;

            console.log('📸 Received base64 image from Pi:', {
                size: imageData.length,
                format: 'base64 → Buffer'
            });
        } else {
            return res.status(400).json({ message: 'No image data provided' });
        }

        // Validate image data
        if (!imageData || imageData.length === 0) {
            return res.status(400).json({ message: 'Invalid image data' });
        }

        // Create new detection document
        const imageDetection = new ImageDetection({
            node_id: node_id,
            image: {
                data: imageData,
                contentType: 'image/jpeg'
            },
            classification: classification,
            timestamp: timestamp
        });

        // Save to database
        const savedImage = await imageDetection.save();

        // Save image to local folder based on classification
        if (classification && classification.label) {
            const label = classification.label.toLowerCase().replace(/\s+/g, '_');
            const folderPath = path.join(__dirname, '../../saved_images', label);

            // Create folder if it doesn't exist
            if (!fs.existsSync(folderPath)) {
                fs.mkdirSync(folderPath, { recursive: true });
            }

            // Generate filename with timestamp
            const filename = `${label}_${Date.now()}_${savedImage._id}.jpg`;
            const filePath = path.join(folderPath, filename);

            // Write image to file
            fs.writeFileSync(filePath, imageData);
            console.log(`💾 Image saved to local folder: ${label}/${filename}`);
        }

        // Convert image data to base64 for response
        const base64Image = savedImage.image.data.toString('base64');

        console.log('✅ Image saved successfully:', {
            id: savedImage._id,
            timestamp: timestamp,
            size: imageData.length,
            classification: classification ? classification.label : 'none',
            confidence: classification ? classification.confidence : 0
        });

        // Return success with image data
        res.status(200).json({
            message: 'Image saved successfully',
            _id: savedImage._id,
            timestamp: timestamp,
            image: {
                data: base64Image,
                contentType: 'image/jpeg'
            },
            classification: savedImage.classification
        });
    } catch (error) {
        console.error('❌ Error saving image:', error);
        res.status(500).json({ message: error.message });
    }
};// Get historical image detections
exports.getImageHistory = async (req, res) => {
    try {
        const { limit = 10 } = req.query;
        const images = await ImageDetection.find()
            .sort({ timestamp: -1 })
            .limit(Number(limit));

        // Convert image data to base64 for each image
        const imagesWithBase64 = images.map(img => ({
            _id: img._id,
            node_id: img.node_id,
            timestamp: img.timestamp,
            classification: img.classification,
            image: img.image && img.image.data ? {
                data: Buffer.from(img.image.data).toString('base64'),
                contentType: img.image.contentType || 'image/jpeg'
            } : null
        }));

        res.json(imagesWithBase64);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Delete an image detection
exports.deleteImageDetection = async (req, res) => {
    try {
        const { id } = req.params;
        const result = await ImageDetection.findByIdAndDelete(id);

        if (!result) {
            return res.status(404).json({ message: 'Image not found' });
        }

        console.log('🗑️  Image deleted:', id);
        res.json({ message: 'Image deleted successfully', id });
    } catch (error) {
        console.error('Error deleting image:', error);
        res.status(500).json({ message: error.message });
    }
};

// Delete all images (useful for clearing test data)
exports.deleteAllImages = async (req, res) => {
    try {
        const result = await ImageDetection.deleteMany({});

        console.log('🗑️  All images deleted:', result.deletedCount);
        res.json({
            message: 'All images deleted successfully',
            count: result.deletedCount
        });
    } catch (error) {
        console.error('Error deleting all images:', error);
        res.status(500).json({ message: error.message });
    }
};

// Get list of saved images from local folders
exports.getSavedImages = async (req, res) => {
    try {
        const savedImagesPath = path.join(__dirname, '../../saved_images');

        // Create directory if it doesn't exist
        if (!fs.existsSync(savedImagesPath)) {
            fs.mkdirSync(savedImagesPath, { recursive: true });
            return res.json([]);
        }

        const categories = fs.readdirSync(savedImagesPath);
        const imagesList = [];

        categories.forEach(category => {
            const categoryPath = path.join(savedImagesPath, category);
            if (fs.statSync(categoryPath).isDirectory()) {
                const files = fs.readdirSync(categoryPath);
                files.forEach(file => {
                    if (file.match(/\.(jpg|jpeg|png)$/i)) {
                        imagesList.push({
                            category: category,
                            filename: file,
                            path: `/saved_images/${category}/${file}`,
                            timestamp: fs.statSync(path.join(categoryPath, file)).mtime
                        });
                    }
                });
            }
        });

        // Sort by timestamp, newest first
        imagesList.sort((a, b) => b.timestamp - a.timestamp);

        res.json(imagesList);
    } catch (error) {
        console.error('Error getting saved images:', error);
        res.status(500).json({ message: error.message });
    }
};
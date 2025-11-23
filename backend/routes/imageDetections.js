const express = require('express');
const router = express.Router();
const { getLatestImage, createImageDetection, getImageHistory, deleteImageDetection, deleteAllImages, getSavedImages } = require('../controllers/imageDetectionController');
const fileUpload = require('express-fileupload');

// Configure file upload middleware
router.use(fileUpload({
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB max file size
    useTempFiles: false,
    abortOnLimit: true,
    responseOnLimit: "File size is too large (max 10MB)"
}));

// Routes
router.get('/latest', getLatestImage);
router.post('/create', createImageDetection);
router.get('/history', getImageHistory);
router.delete('/delete/:id', deleteImageDetection);
router.delete('/delete-all', deleteAllImages);
router.get('/saved-images', getSavedImages);

module.exports = router;
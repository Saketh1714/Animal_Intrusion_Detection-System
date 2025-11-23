#!/usr/bin/env node
/**
 * CLEANUP TEST IMAGES - Automatic version
 * Run: node cleanup-images.js
 */

const https = require('https');
const http = require('http');

// Your configuration
const BACKEND_URL = 'http://localhost:3001/api';
const JWT_TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI2OTA0NGJiMzIxZjIxM2ZiMzliM2NkMDYiLCJlbWFpbCI6Im1hZGFyYXB1c2FrZXRoN0BnbWFpbC5jb20iLCJpYXQiOjE3NjM4NzQ1MzMsImV4cCI6MTc2Mzk2MDkzM30.P0_myEfz8UN52oXQziudscLasn1C23E7nXq72frvPC8';

function makeRequest(url, method = 'GET', headers = {}, body = null) {
    return new Promise((resolve, reject) => {
        try {
            const urlObj = new URL(url);
            const isHttps = urlObj.protocol === 'https:';
            const client = isHttps ? https : http;

            const options = {
                method: method,
                headers: headers
            };

            const req = client.request(urlObj, options, (res) => {
                let data = '';
                res.on('data', chunk => data += chunk);
                res.on('end', () => {
                    try {
                        resolve({
                            status: res.statusCode,
                            data: data ? JSON.parse(data) : null
                        });
                    } catch (e) {
                        resolve({
                            status: res.statusCode,
                            data: data
                        });
                    }
                });
            });

            req.on('error', reject);
            if (body) req.write(JSON.stringify(body));
            req.end();
        } catch (error) {
            reject(error);
        }
    });
}

async function main() {
    console.log(`
================================================================================
🗑️  CLEANUP TEST IMAGES - AUTOMATIC MODE
================================================================================
This will:
1. Fetch all images from database
2. Find and DELETE only test images
3. Keep all real Pi detections
4. Show confirmation
`);

    try {
        const headers = {
            'Authorization': `Bearer ${JWT_TOKEN}`,
            'Content-Type': 'application/json'
        };

        console.log('⏳ Fetching all images from database...\n');

        const historyUrl = `${BACKEND_URL}/images/history?limit=100`;
        const response = await makeRequest(historyUrl, 'GET', headers);

        if (response.status !== 200) {
            console.log(`❌ Error: ${response.status}`);
            console.log('Response:', response.data);
            process.exit(1);
        }

        const images = response.data;
        if (!Array.isArray(images)) {
            console.log('❌ Error: Unexpected response format');
            process.exit(1);
        }

        console.log(`✅ Found ${images.length} total images in database\n`);
        console.log('='.repeat(80));

        const testImages = [];
        const realImages = [];

        images.forEach((img, index) => {
            const classification = img.classification || {};
            const label = classification.label || 'unknown';
            const timestamp = img.timestamp || 'N/A';
            const imgId = img._id || 'N/A';

            const isTest = ['test', 'test-animal', 'test_detection'].includes(String(label).toLowerCase()) ||
                String(label).toLowerCase().includes('test');

            if (isTest) {
                testImages.push({ id: imgId, label, timestamp });
                console.log(`${index + 1}. 🧪 TEST     - ${label.padEnd(20)} - ${timestamp}`);
            } else {
                realImages.push({ id: imgId, label, timestamp });
                console.log(`${index + 1}. ✅ REAL     - ${label.padEnd(20)} - ${timestamp}`);
            }
        });

        console.log('\n' + '='.repeat(80));
        console.log(`SUMMARY: ${realImages.length} real | ${testImages.length} test`);
        console.log('='.repeat(80));

        if (realImages.length > 0) {
            console.log('\n🎯 Real images (will KEEP):');
            realImages.forEach(img => {
                console.log(`   ✅ ${img.label} - ${img.timestamp}`);
            });
        }

        if (testImages.length > 0) {
            console.log('\n🧪 Test images (will DELETE):');
            testImages.forEach(img => {
                console.log(`   🗑️  ${img.label} - ${img.timestamp}`);
            });

            console.log('\n' + '='.repeat(80));
            console.log(`🔄 DELETING ${testImages.length} test images...`);
            console.log('='.repeat(80) + '\n');

            let deletedCount = 0;
            for (const img of testImages) {
                try {
                    const deleteUrl = `${BACKEND_URL}/images/delete/${img.id}`;
                    const deleteRes = await makeRequest(deleteUrl, 'DELETE', headers);

                    if (deleteRes.status === 200) {
                        console.log(`✅ Deleted: ${img.label}`);
                        deletedCount++;
                    } else {
                        console.log(`❌ Failed to delete: ${img.label} (${deleteRes.status})`);
                    }
                } catch (error) {
                    console.log(`❌ Error deleting ${img.label}: ${error.message}`);
                }
            }

            console.log('\n' + '='.repeat(80));
            console.log(`✅ RESULT: Successfully deleted ${deletedCount}/${testImages.length} test images`);
            console.log('='.repeat(80));
        } else {
            console.log('\n✅ No test images found! Database is already clean!');
        }

        console.log(`
📋 What to do next:

1. Open frontend: http://localhost:5173/sensors
2. Press Ctrl+F5 (hard refresh) to clear browser cache
3. Scroll to "Animal Detection" card
4. You should see real image from Pi (not test gradient!)

✅ Database now contains:
   - ${realImages.length} real detections from Pi
   - 0 test images
`);

        process.exit(0);

    } catch (error) {
        console.log(`\n❌ Error: ${error.message}`);
        console.log('\nMake sure:');
        console.log('  1. Backend is running (npm run dev in backend folder)');
        console.log('  2. MongoDB is connected');
        console.log('  3. JWT token is valid');
        process.exit(1);
    }
}

main();

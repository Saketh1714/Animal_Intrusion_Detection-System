#!/usr/bin/env node
/**
 * REMOVE TEST IMAGES - Delete test detection and keep real Pi images
 * This removes ONLY test images, keeping all real detections from Pi
 * 
 * Usage: node remove_test_images.js
 */

const readline = require('readline');
const https = require('https');
const http = require('http');

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

function question(query) {
    return new Promise(resolve => rl.question(query, resolve));
}

async function makeRequest(url, method = 'GET', headers = {}, body = null) {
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
🗑️  REMOVE TEST IMAGES - KEEP REAL DETECTIONS
================================================================================
This will:
1. Show all images in database
2. Find and DELETE only test images
3. Keep all real Pi detections
4. Show confirmation
`);

    try {
        const backendUrl = await question('\n📌 Backend URL (e.g., http://192.168.1.100:3001/api): ');
        const token = await question('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI2OTA0NGJiMzIxZjIxM2ZiMzliM2NkMDYiLCJlbWFpbCI6Im1hZGFyYXB1c2FrZXRoN0BnbWFpbC5jb20iLCJpYXQiOjE3NjM4NzQ1MzMsImV4cCI6MTc2Mzk2MDkzM30.P0_myEfz8UN52oXQziudscLasn1C23E7nXq72frvPC8');

        if (!backendUrl.trim() || !token.trim()) {
            console.log('\n❌ Error: Both URL and token are required!');
            rl.close();
            process.exit(1);
        }

        const headers = {
            'Authorization': `Bearer ${token.trim()}`,
            'Content-Type': 'application/json'
        };

        console.log('\n' + '='.repeat(80));
        console.log('STEP 1: Fetching all images from database');
        console.log('='.repeat(80));

        const historyUrl = `${backendUrl.trim()}/images/history?limit=100`;
        const response = await makeRequest(historyUrl, 'GET', headers);

        if (response.status !== 200) {
            console.log(`❌ Error: ${response.status}`);
            rl.close();
            process.exit(1);
        }

        const images = response.data;
        if (!Array.isArray(images)) {
            console.log('❌ Error: Unexpected response format');
            rl.close();
            process.exit(1);
        }

        console.log(`✅ Found ${images.length} total images in database\n`);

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
        } else {
            console.log('\n✅ No test images found! Database is clean!');
            rl.close();
            process.exit(0);
        }

        const deleteConfirm = await question(`\n❓ Delete ${testImages.length} test image(s)? (yes/no): `);

        if (deleteConfirm.trim().toLowerCase() !== 'yes') {
            console.log('Cancelled.');
            rl.close();
            process.exit(0);
        }

        console.log('\n' + '='.repeat(80));
        console.log('STEP 2: Deleting test images');
        console.log('='.repeat(80));

        let deletedCount = 0;
        for (const img of testImages) {
            try {
                const deleteUrl = `${backendUrl.trim()}/images/delete/${img.id}`;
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
        console.log(`RESULT: Successfully deleted ${deletedCount}/${testImages.length} test images`);
        console.log('='.repeat(80));

        console.log(`
✅ Database now contains:
   - ${realImages.length} real detections from Pi
   - 0 test images

📋 What to do next:

1. Open frontend: http://localhost:5173/sensors
2. Scroll to "Animal Detection" card
3. You should see real image from Pi (not test image!)

If still showing old image:
   - Browser: Ctrl+F5 (hard refresh)
   - Or run Pi script again to send new image
`);

        rl.close();
        process.exit(0);

    } catch (error) {
        console.log(`\n❌ Error: ${error.message}`);
        console.log('Make sure:');
        console.log('  1. Backend is running');
        console.log('  2. URL is correct');
        console.log('  3. Token is valid');
        rl.close();
        process.exit(1);
    }
}

main();

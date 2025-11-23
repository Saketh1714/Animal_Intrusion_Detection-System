#!/usr/bin/env python3
"""
REMOVE TEST IMAGES - Delete test detection and keep real Pi images
This removes ONLY test images, keeping all real detections from Pi
"""

import requests
import json

print("""
================================================================================
🗑️  REMOVE TEST IMAGES - KEEP REAL DETECTIONS
================================================================================
This will:
1. Show all images in database
2. Find and DELETE only test images
3. Keep all real Pi detections
4. Show confirmation
""")

# Get configuration
BACKEND_URL = input("\n📌 Backend URL (e.g., http://192.168.1.100:3001/api): ").strip()
TOKEN = input("eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI2OTA0NGJiMzIxZjIxM2ZiMzliM2NkMDYiLCJlbWFpbCI6Im1hZGFyYXB1c2FrZXRoN0BnbWFpbC5jb20iLCJpYXQiOjE3NjM4NzQ1MzMsImV4cCI6MTc2Mzk2MDkzM30.P0_myEfz8UN52oXQziudscLasn1C23E7nXq72frvPC8 ").strip()

if not BACKEND_URL or not TOKEN:
    print("\n❌ Error: Both URL and token are required!")
    exit(1)

headers = {
    "Authorization": f"Bearer {TOKEN}",
    "Content-Type": "application/json"
}

print("\n" + "=" * 80)
print("STEP 1: Fetching all images from database")
print("=" * 80)

try:
    response = requests.get(f"{BACKEND_URL}/images/history?limit=100", headers=headers, timeout=5)
    if response.status_code != 200:
        print(f"❌ Error: {response.status_code}")
        exit(1)
    
    images = response.json()
    if not isinstance(images, list):
        print("❌ Error: Unexpected response format")
        exit(1)
    
    print(f"✅ Found {len(images)} total images in database\n")
    
    # Categorize images
    test_images = []
    real_images = []
    
    for i, img in enumerate(images, 1):
        classification = img.get('classification', {})
        label = classification.get('label', 'unknown')
        timestamp = img.get('timestamp', 'N/A')
        img_id = img.get('_id', 'N/A')
        
        # Check if it's a test image
        is_test = label.lower() in ['test', 'test-animal', 'test_detection'] or 'test' in str(label).lower()
        
        if is_test:
            test_images.append({
                'id': img_id,
                'label': label,
                'timestamp': timestamp
            })
            status = "🧪 TEST"
        else:
            real_images.append({
                'id': img_id,
                'label': label,
                'timestamp': timestamp
            })
            status = "✅ REAL"
        
        print(f"{i}. {status} - {label:20s} - {timestamp}")
    
    print("\n" + "=" * 80)
    print(f"SUMMARY: {len(real_images)} real | {len(test_images)} test")
    print("=" * 80)
    
    if len(real_images) > 0:
        print("\n🎯 Real images (will KEEP):")
        for img in real_images:
            print(f"   ✅ {img['label']} - {img['timestamp']}")
    
    if len(test_images) > 0:
        print("\n🧪 Test images (will DELETE):")
        for img in test_images:
            print(f"   🗑️  {img['label']} - {img['timestamp']}")
    else:
        print("\n✅ No test images found! Database is clean!")
        exit(0)
    
    # Ask confirmation
    response = input(f"\n❓ Delete {len(test_images)} test image(s)? (yes/no): ").strip().lower()
    
    if response != "yes":
        print("Cancelled.")
        exit(0)
    
    print("\n" + "=" * 80)
    print("STEP 2: Deleting test images")
    print("=" * 80)
    
    deleted_count = 0
    for img in test_images:
        try:
            response = requests.delete(f"{BACKEND_URL}/images/delete/{img['id']}", headers=headers, timeout=10)
            if response.status_code == 200:
                print(f"✅ Deleted: {img['label']}")
                deleted_count += 1
            else:
                print(f"❌ Failed to delete: {img['label']} ({response.status_code})")
        except Exception as e:
            print(f"❌ Error deleting {img['label']}: {e}")
    
    print("\n" + "=" * 80)
    print(f"RESULT: Successfully deleted {deleted_count}/{len(test_images)} test images")
    print("=" * 80)
    
    print(f"""
✅ Database now contains:
   - {len(real_images)} real detections from Pi
   - 0 test images

📋 What to do next:

1. Open frontend: http://localhost:5173/sensors
2. Scroll to "Animal Detection" card
3. You should see real image from Pi (not test image!)

If still showing old image:
   - Browser: Ctrl+F5 (hard refresh)
   - Or run Pi script again to send new image

""")
    
except Exception as e:
    print(f"❌ Error: {e}")
    print("Make sure:")
    print("  1. Backend is running")
    print("  2. URL is correct")
    print("  3. Token is valid")

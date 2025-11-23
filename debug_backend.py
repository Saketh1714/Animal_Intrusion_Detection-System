#!/usr/bin/env python3
"""
DEBUGGING SCRIPT - Test if images are being transmitted correctly
Run this on your Raspberry Pi to debug the connection
"""

import requests
import json
from datetime import datetime

print("""
================================================================================
🔧 DEBUGGING SCRIPT - Test Backend Connection
================================================================================
This script will test if your Pi can connect to the backend correctly.
Run this before running the main detection script.
""")

# Get user input
print("\nEnter your configuration:")
BACKEND_URL = input("Backend URL (e.g., http://192.168.1.100:3001/api): ").strip()
TOKEN = input("JWT Token (paste your token): ").strip()

if not BACKEND_URL or not TOKEN:
    print("❌ Error: Both URL and token are required!")
    exit(1)

print("\n" + "=" * 80)
print("Running tests...")
print("=" * 80)

# Test 1: Backend connectivity
print("\n[Test 1] Backend connectivity")
try:
    response = requests.get(f"{BACKEND_URL}/images/latest", timeout=5)
    print(f"✅ Backend is reachable")
    print(f"   Status: {response.status_code}")
except requests.exceptions.ConnectionError:
    print(f"❌ Cannot connect to backend")
    print(f"   URL: {BACKEND_URL}")
    print(f"   Check: IP address correct? Backend running? Firewall open?")
    exit(1)
except Exception as e:
    print(f"❌ Error: {e}")
    exit(1)

# Test 2: Authentication
print("\n[Test 2] Authentication")
try:
    headers = {"Authorization": f"Bearer {TOKEN}"}
    response = requests.get(f"{BACKEND_URL}/images/latest", headers=headers, timeout=5)
    
    if response.status_code == 401:
        print(f"❌ Authentication failed (401)")
        print(f"   Token might be expired or invalid")
    elif response.status_code == 200:
        print(f"✅ Authentication successful")
        data = response.json()
        if data.get('_id'):
            print(f"   Found {data.get('_id')}")
        else:
            print(f"   Response: {json.dumps(data, indent=2)[:200]}")
    else:
        print(f"⚠️  Unexpected status: {response.status_code}")
        print(f"   Response: {response.text[:200]}")
except Exception as e:
    print(f"❌ Error: {e}")

# Test 3: Upload test image
print("\n[Test 3] Test image upload")
try:
    test_payload = {
        "image": "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
        "classification": {
            "label": "test",
            "confidence": 0.95
        },
        "node_id": "1",
        "timestamp": datetime.now().isoformat()
    }
    
    headers = {
        "Authorization": f"Bearer {TOKEN}",
        "Content-Type": "application/json"
    }
    
    response = requests.post(f"{BACKEND_URL}/images/create", json=test_payload, headers=headers, timeout=10)
    
    if response.status_code == 200:
        print(f"✅ Image upload successful")
        result = response.json()
        print(f"   ID: {result.get('_id')}")
    elif response.status_code == 401:
        print(f"❌ Upload failed - Authentication (401)")
    else:
        print(f"❌ Upload failed - Status: {response.status_code}")
        print(f"   Response: {response.text[:200]}")
except Exception as e:
    print(f"❌ Error: {e}")

# Test 4: Get latest image
print("\n[Test 4] Retrieve latest image")
try:
    headers = {"Authorization": f"Bearer {TOKEN}"}
    response = requests.get(f"{BACKEND_URL}/images/latest", headers=headers, timeout=5)
    
    if response.status_code == 200:
        data = response.json()
        if data.get('_id'):
            print(f"✅ Latest image retrieved")
            print(f"   ID: {data.get('_id')}")
            print(f"   Classification: {data.get('classification', {}).get('label', 'N/A')}")
            print(f"   Has image data: {bool(data.get('image', {}).get('data'))}")
        else:
            print(f"ℹ️  No images in database yet")
    else:
        print(f"❌ Failed - Status: {response.status_code}")
except Exception as e:
    print(f"❌ Error: {e}")

print("\n" + "=" * 80)
print("✅ All tests completed!")
print("=" * 80)
print("""
If all tests passed:
  1. Your backend is working
  2. Your authentication is correct
  3. You can upload images
  4. Ready to run the main detection script!

If any test failed:
  1. Check the error message
  2. Fix the issue
  3. Run this script again

Next step:
  Run: python3 pi_yolo_detection_modified.py
""")

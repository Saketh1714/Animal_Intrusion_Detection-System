#!/usr/bin/env python3
"""
CLEAR TEST IMAGES - Remove old test data from database
Run this script to clear all old images and start fresh
"""

import requests
import json

print("""
================================================================================
🗑️  CLEAR TEST IMAGES FROM DATABASE
================================================================================
This will DELETE ALL images from the database and start fresh.
When your Pi script runs, it will send new real images.
""")

# Get configuration
BACKEND_URL = input("Backend URL (e.g., http://192.168.1.100:3001/api): ").strip()
TOKEN = input("JWT Token (paste your token): ").strip()

if not BACKEND_URL or not TOKEN:
    print("❌ Error: Both URL and token are required!")
    exit(1)

# Confirm deletion
response = input("\n⚠️  WARNING: This will DELETE ALL images! Continue? (yes/no): ").strip().lower()
if response != "yes":
    print("Cancelled.")
    exit(0)

print("\nDeleting all images from database...")

try:
    headers = {
        "Authorization": f"Bearer {TOKEN}",
        "Content-Type": "application/json"
    }
    
    response = requests.delete(f"{BACKEND_URL}/images/delete-all", headers=headers, timeout=10)
    
    if response.status_code == 200:
        data = response.json()
        count = data.get('count', 0)
        print(f"✅ Successfully deleted {count} images")
        print("\n🎉 Database is now CLEAN!")
        print("📌 Now run your Pi script to send fresh images")
    else:
        print(f"❌ Error: {response.status_code}")
        print(f"Response: {response.text}")
except Exception as e:
    print(f"❌ Error: {e}")
    print("Make sure:")
    print("  1. Backend is running")
    print("  2. URL is correct (includes IP, not localhost)")
    print("  3. Token is valid")

#!/usr/bin/env python3
"""
Quick Start Configuration Helper
This script helps you configure the detection script with backend details
"""

import os
import sys

def create_config():
    print("\n" + "="*60)
    print("🎯 QUICK START - Pi Animal Detection Configuration")
    print("="*60)
    
    print("\n📋 STEP 1: Configure Backend Connection")
    print("-" * 60)
    backend_url = input("Enter Backend URL (e.g., http://192.168.1.100:3001/api): ").strip()
    
    if not backend_url:
        backend_url = "http://localhost:3001/api"
        print(f"Using default: {backend_url}")
    
    print("\n📋 STEP 2: Get Authentication Token")
    print("-" * 60)
    print("Option A: Login to get token automatically")
    use_auto = input("Do you want to login now? (y/n): ").lower().strip()
    
    token = None
    if use_auto == 'y':
        import requests
        try:
            email = input("Email: ").strip()
            password = input("Password: ").strip()
            
            response = requests.post(
                f"{backend_url}/auth/login",
                json={"email": email, "password": password},
                timeout=5
            )
            
            if response.status_code == 200:
                token = response.json().get('token')
                print(f"✅ Got token successfully!")
            else:
                print(f"❌ Login failed: {response.status_code}")
        except Exception as e:
            print(f"❌ Error: {str(e)}")
    
    if not token:
        print("\nOption B: Manual token entry")
        token = input("Paste your JWT token here: ").strip()
    
    print("\n📋 STEP 3: Capture Interval")
    print("-" * 60)
    interval = input("How often to capture? (default 20 seconds): ").strip()
    
    try:
        interval = int(interval) if interval else 20
    except ValueError:
        interval = 20
        print(f"Invalid input, using default: {interval}s")
    
    print("\n📋 STEP 4: Model Path")
    print("-" * 60)
    model_path = input("YOLO model path (default: /home/project/animal/best.pt): ").strip()
    
    if not model_path:
        model_path = "/home/project/animal/best.pt"
    
    # Display summary
    print("\n" + "="*60)
    print("📊 CONFIGURATION SUMMARY")
    print("="*60)
    print(f"Backend URL:      {backend_url}")
    print(f"Capture Interval: {interval} seconds")
    print(f"Model Path:       {model_path}")
    print(f"Token:            {token[:20]}..." if token else "Token: NOT SET")
    
    # Generate config snippet
    print("\n" + "="*60)
    print("📝 ADD THIS TO pi_yolo_detection_modified.py:")
    print("="*60)
    print(f"""
BACKEND_URL = "{backend_url}"
TOKEN = "{token}"
CAPTURE_INTERVAL = {interval}
MODEL_PATH = "{model_path}"
    """)
    
    print("\n✅ Configuration complete!")
    print("\n🚀 Next: Run the detection script")
    print("   python3 pi_yolo_detection_modified.py")
    
    return {
        "backend_url": backend_url,
        "token": token,
        "interval": interval,
        "model_path": model_path
    }

if __name__ == "__main__":
    config = create_config()

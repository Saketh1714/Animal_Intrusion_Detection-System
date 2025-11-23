#!/usr/bin/env python3
"""
Helper script to get JWT token from your backend for Pi authentication
Run this on your Pi or any computer with Python installed
"""

import requests
import json
import sys

def get_token(backend_url, email, password):
    """
    Get JWT token from backend for authentication
    """
    try:
        print(f"🔐 Connecting to backend: {backend_url}")
        
        response = requests.post(
            f"{backend_url}/auth/login",
            json={"email": email, "password": password},
            timeout=5
        )
        
        if response.status_code == 200:
            data = response.json()
            token = data.get('token')
            
            if token:
                print(f"\n✅ Authentication successful!")
                print(f"📌 Your JWT Token:")
                print(f"\n{token}\n")
                print("📝 Copy this token and paste it in pi_yolo_detection_modified.py:")
                print('TOKEN = "' + token + '"')
                return token
            else:
                print(f"❌ No token in response: {data}")
                return None
        else:
            print(f"❌ Authentication failed: {response.status_code}")
            print(f"Response: {response.text}")
            return None
            
    except requests.exceptions.ConnectionError:
        print(f"❌ Cannot connect to backend at {backend_url}")
        print("Make sure backend is running: cd backend && npm start")
        return None
    except Exception as e:
        print(f"❌ Error: {str(e)}")
        return None

if __name__ == "__main__":
    print("=" * 50)
    print("🔑 JWT Token Generator for Animal Detection Pi")
    print("=" * 50)
    
    backend_url = input("\nBackend URL (default: http://localhost:3001/api): ").strip()
    if not backend_url:
        backend_url = "http://localhost:3001/api"
    
    email = input("Email (your login email): ").strip()
    password = input("Password (your login password): ").strip()
    
    token = get_token(backend_url, email, password)
    
    if token:
        print("\n" + "=" * 50)
        print("✅ Token ready to use!")
        print("=" * 50)

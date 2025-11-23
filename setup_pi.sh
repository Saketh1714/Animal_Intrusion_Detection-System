#!/bin/bash
# Quick setup for Pi detection script

echo "🚀 Setting up Animal Detection on Raspberry Pi"
echo "=============================================="

# Install required packages
echo "📦 Installing required packages..."
pip install requests opencv-python picamera2 ultralytics

echo ""
echo "✅ Packages installed!"
echo ""
echo "📝 SETUP INSTRUCTIONS:"
echo "====================="
echo ""
echo "Step 1: Get your JWT token"
echo "  Run: python3 get_token.py"
echo "  Enter your login credentials"
echo "  Copy the token"
echo ""
echo "Step 2: Configure the detection script"
echo "  Edit: pi_yolo_detection_modified.py"
echo "  Replace: TOKEN = 'YOUR_JWT_TOKEN_HERE'"
echo "  With your actual token"
echo ""
echo "Step 3: Make sure backend is running"
echo "  On your computer: cd backend && npm start"
echo ""
echo "Step 4: Run the detection script"
echo "  python3 pi_yolo_detection_modified.py"
echo ""
echo "🎯 That's it! Images will be captured every 20 seconds"
echo "   and sent to your database automatically!"

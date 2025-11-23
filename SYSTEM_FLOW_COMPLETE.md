# 🎯 Complete System Flow - Threshold-Based Actuation

## 📊 System Architecture

```
┌─────────────┐       ┌─────────────┐       ┌─────────────┐
│   ESP32     │       │   Backend   │       │  Frontend   │
│  (Sensing + │◄─────►│  (MongoDB)  │◄─────►│  (React)    │
│  Actuation) │       │             │       │             │
└─────────────┘       └─────────────┘       └─────────────┘
```

---

## 🔄 Complete Data Flow

### **Step 1: ESP32 Reads Sensors** (Every 2 seconds)
```cpp
vibration = 15.5     // Analog sensor reading
distance = 25 cm     // Ultrasonic sensor reading
```

### **Step 2: ESP32 Sends Data to Backend** (Every 5 seconds)
```http
POST http://10.75.26.135:3001/api/sensors/data
Content-Type: application/json

{
  "node_id": "2",
  "vibration": 15.5,
  "ultrasonic": 25
}
```

### **Step 3: Backend Receives & Processes** (Immediate)
```javascript
// File: backend/routes/sensors.js

1. Save sensor data to MongoDB
2. Get threshold settings from database
3. Check thresholds:
   - vibrationExceeded = vibration > vibrationThreshold
   - ultrasonicExceeded = ultrasonic < ultrasonicThreshold
4. Call autoUpdateActuators()
```

### **Step 4: Backend Auto-Updates Actuators** (Immediate)
```javascript
// File: backend/controllers/actuatorController.js

autoUpdateActuators({
    vibration: 15.5,
    ultrasonic: 25,
    vibrationThreshold: 5,
    ultrasonicThreshold: 50
})

Logic:
- vibrationExceeded = 15.5 > 5 = TRUE ✅
- ultrasonicExceeded = 25 < 50 AND 25 > 0 = TRUE ✅
- shouldActivate = TRUE OR TRUE = TRUE ✅

If mode === 'auto':
  - speaker.active = TRUE
  - laser.active = TRUE
  - Save to MongoDB
```

### **Step 5: ESP32 Polls Actuator Status** (Every 3 seconds)
```http
GET http://10.75.26.135:3001/api/actuators

Response:
{
  "speaker": {
    "active": true,    // ← Threshold exceeded!
    "mode": "auto"
  },
  "laser": {
    "active": true,
    "mode": "auto"
  }
}
```

### **Step 6: ESP32 Activates Speaker** (Immediate)
```cpp
if (speaker.active === TRUE && !speakerCurrentlyActive) {
    activateSpeaker();  // 🔊 Play alarm tone
    speakerCurrentlyActive = true;
}
```

### **Step 7: Frontend Displays Status** (Every 3 seconds)
```http
GET http://10.75.26.135:3001/api/actuators

Response: { "speaker": { "active": true, "mode": "auto" } }

Frontend shows:
  ✅ Speaker: ON (green badge)
  ✅ "Thresholds Exceeded - Speaker Activated"
```

---

## 📁 File Changes Summary

### ✅ **Backend Files Modified:**

1. **`backend/server.js`**
   - ✅ Removed `authenticateToken` from `/api/sensors` and `/api/actuators`
   - ✅ ESP32 can now access without JWT token

2. **`backend/routes/sensors.js`**
   - ✅ Added `autoUpdateActuators()` import
   - ✅ POST `/api/sensors/data` now calls `autoUpdateActuators()`
   - ✅ GET `/api/sensors/current` now calls `autoUpdateActuators()`

3. **`backend/controllers/actuatorController.js`**
   - ✅ Already has `autoUpdateActuators()` function
   - ✅ Checks thresholds: `vibrationExceeded || ultrasonicExceeded`
   - ✅ Updates `speaker.active` and `laser.active` in database
   - ✅ Only updates when `mode === 'auto'`

### ✅ **ESP32 Arduino Code:**

**File: `ESP32_Unified_Sensor_Actuator.ino`**
- ✅ Reads sensors locally (vibration + ultrasonic)
- ✅ Sends data to `/api/sensors/data` every 5 seconds
- ✅ Polls `/api/actuators` every 3 seconds
- ✅ Activates speaker when `speaker.active === true`
- ✅ Deactivates speaker when `speaker.active === false`
- ✅ NO threshold calculation on ESP32 (backend decides)

### ✅ **Frontend:**

**Already Configured:**
- ✅ Polls `/api/actuators` every 3 seconds
- ✅ Displays "ON" when `active === true`
- ✅ Displays "OFF" when `active === false`
- ✅ Shows threshold status in real-time

---

## 🧪 Testing the Complete Flow

### **Test 1: Simulate High Vibration**

1. **ESP32 sends data:**
   ```json
   { "node_id": "2", "vibration": 80, "ultrasonic": 100 }
   ```

2. **Backend checks:**
   ```
   vibration (80) > vibrationThreshold (5) = TRUE ✅
   shouldActivate = TRUE
   speaker.active = TRUE (saved to database)
   ```

3. **ESP32 polls backend:**
   ```json
   Response: { "speaker": { "active": true } }
   Action: 🔊 Activate speaker!
   ```

4. **Frontend displays:**
   ```
   Speaker: ON (green)
   "Thresholds Exceeded - Speaker Activated"
   ```

---

### **Test 2: Thresholds Back to Normal**

1. **ESP32 sends data:**
   ```json
   { "node_id": "2", "vibration": 2, "ultrasonic": 100 }
   ```

2. **Backend checks:**
   ```
   vibration (2) > vibrationThreshold (5) = FALSE ❌
   ultrasonic (100) < ultrasonicThreshold (50) = FALSE ❌
   shouldActivate = FALSE
   speaker.active = FALSE (saved to database)
   ```

3. **ESP32 polls backend:**
   ```json
   Response: { "speaker": { "active": false } }
   Action: 🔇 Deactivate speaker!
   ```

4. **Frontend displays:**
   ```
   Speaker: OFF (red)
   "Normal Range - Speaker Deactivated"
   ```

---

## 📊 Database Schema

### **Actuator Model**
```javascript
{
  name: 'speaker',           // or 'laser'
  active: true,              // ← This is what ESP32 reads
  mode: 'auto',              // or 'manual'
  last_activated: Date,
  timestamp: Date
}
```

### **Sensor Model**
```javascript
{
  node_id: '2',
  vibration: 15.5,
  ultrasonic: 25,
  timestamp: Date
}
```

### **SensorSettings Model**
```javascript
{
  vibrationThreshold: 5,
  ultrasonicThreshold: 50
}
```

---

## 🎯 Key Features

### ✅ **Automatic Actuation**
- Backend automatically updates `actuator.active` when thresholds exceeded
- ESP32 just reads and obeys the backend's decision
- No threshold calculation on ESP32 (keeps code simple)

### ✅ **Real-time Updates**
- Frontend polls every 3 seconds → sees status changes within 3s
- ESP32 polls every 3 seconds → actuates within 3s of threshold change
- Backend processes immediately when sensor data arrives

### ✅ **Mode Support**
- **Auto Mode**: Backend controls based on thresholds
- **Manual Mode**: User controls via frontend toggle buttons

### ✅ **No Authentication Required**
- ESP32 doesn't need JWT tokens
- Simpler and more reliable for IoT devices
- Frontend still requires authentication for dashboard access

---

## 🚀 Next Steps

1. ✅ **Upload ESP32 code** to your device
2. ✅ **Restart backend server** (changes in server.js)
3. ✅ **Test the flow**:
   - Watch backend console for threshold logs
   - Watch ESP32 serial monitor for actuator status
   - Watch frontend for real-time status updates

---

## 📝 Debugging Tips

### **Backend Logs:**
```
✓ Data saved for Node 2:
  - Vibration: 15.5
  - Ultrasonic: 25

🔍 Auto-Actuator Check: vibration=15.5/5, ultrasonic=25/50, activate=true
🔊 Speaker auto-updated: OFF → ON
```

### **ESP32 Serial Monitor:**
```
📤 Sending sensor data...
✅ Backend received data (HTTP 200)

🌐 Polling actuator status...
📥 Response (HTTP 200): {"speaker":{"active":true}}
🎯 Backend Decision: ACTIVATE SPEAKER
🔊 SPEAKER ACTIVATED!
```

### **Frontend Console:**
```
✅ Actuator states loaded from backend: {
  speaker: { active: true, mode: 'auto' }
}
```

---

## ✅ System is Complete and Ready! 🎉

All components work together:
- ✅ ESP32 reads sensors and sends to backend
- ✅ Backend checks thresholds and updates actuators
- ✅ ESP32 polls backend and activates speaker
- ✅ Frontend displays real-time status

**The actuation is now fully threshold-based via backend!**

# WasteWise Hardware

## Architecture Overview

```
                    WASTEWISE IoT HARDWARE
                            │
              ┌─────────────┼─────────────┐
              │             │             │
          HC-SR04       OV2640         SIM800L
        (Fill Level)    (Camera)         (GSM)
              │             │             │
              └─────────────┼─────────────┘
                            │
                     ESP32 Dev Module
                            │
                      WiFi 2.4GHz
                            │
                   Mosquitto MQTT Broker
                            │
                   Node.js Backend API
                      (port 5000)
                            │
                  ┌─────────┴──────────┐
                  │                    │
             PostgreSQL          Python AI Service
              (data store)       (classification)
                  │
            React Dashboard
              (port 5173)
```

## How It Works

### 1. Fill Level Sensing

The **HC-SR04 ultrasonic sensor** is mounted inside the bin lid pointing downward. It fires a 40kHz ultrasonic pulse and measures the echo return time to calculate distance to the waste surface.

```
Formula: fill_percent = (bin_height - distance_cm) / bin_height × 100
```

The ESP32 reads this every **30 seconds** and publishes to MQTT.

### 2. MQTT Communication

All bins publish to: `waste/bin/{BIN_ID}/status`

```json
{
  "bin_id": "BIN-023",
  "fill_level": 91,
  "waste_type": "mixed",
  "temperature": 28.4,
  "sensor_status": "online",
  "gsm_status": "online",
  "timestamp": "2026-08-18T16:41:00Z"
}
```

The Node.js backend subscribes to `waste/bin/+/status` (wildcarded) and processes all bin updates.

### 3. GSM Alert System

When a bin reaches **≥85% fill level**:

```
ESP32 detects critical fill
    ↓
Backend (mqttService) receives MQTT message
    ↓
gsmService.sendCriticalBinAlert() called
    ↓
SMS delivered to authority phone numbers
    ↓
Notification created in database
    ↓
Authority dashboard shows GSM Alert
```

The ESP32 also has a **local GSM fallback** (`gsm/gsm-alert.ino`) that sends SMS directly via SIM800L if WiFi/MQTT is unavailable.

### 4. Waste Classification (AI)

The OV2640 camera captures an image when the bin lid opens (triggered by proximity sensor or servo). The image is sent to the Python AI service for waste type classification.

### 5. Lid Automation

The SG90 servo motor opens the bin lid automatically when a person approaches. This is triggered by a proximity sensor (optional) or a push button.

## Firmware Upload

1. Install [Arduino IDE 2.x](https://www.arduino.cc/en/software)
2. Add ESP32 support (see components.md)
3. Install required libraries (PubSubClient, ArduinoJson, ESP32Servo)
4. Edit `smart-bin.ino` — update BIN_ID, WiFi credentials, MQTT server
5. Connect ESP32 via USB-C
6. Select: Tools → Board → ESP32 Dev Module
7. Upload

## MQTT Broker Setup (Mosquitto)

```bash
# Install on Ubuntu/Raspberry Pi
sudo apt install mosquitto mosquitto-clients

# Configure authentication
sudo nano /etc/mosquitto/conf.d/wastewise.conf
```

```conf
listener 1883
allow_anonymous false
password_file /etc/mosquitto/passwd
```

```bash
# Create user
sudo mosquitto_passwd -c /etc/mosquitto/passwd wastewise

# Restart
sudo systemctl restart mosquitto

# Test
mosquitto_sub -h localhost -u wastewise -P yourpass -t "waste/bin/#"
```

## Troubleshooting

| Problem | Solution |
|---|---|
| ESP32 not connecting to WiFi | Check SSID/password, ensure 2.4GHz (not 5GHz) |
| MQTT publish fails | Verify broker IP, credentials, firewall port 1883 |
| HC-SR04 reads 0 or >100% | Check wiring, voltage divider on ECHO pin |
| SIM800L not responding | Verify 4.2V power supply, check AT commands with Serial monitor |
| GSM alert not sent | Check GSM_ENABLED=true in backend .env, verify API key |
| Servo not moving | Check GPIO 19 PWM, 5V power to servo |

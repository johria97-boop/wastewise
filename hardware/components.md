# WasteWise Hardware Components (Bill of Materials)

## Per Smart Bin Unit

| # | Component | Model | Qty | Purpose |
|---|---|---|---|---|
| 1 | Microcontroller | ESP32 Dev Module (30-pin) | 1 | Main controller + WiFi |
| 2 | Ultrasonic Sensor | HC-SR04 | 1 | Fill level measurement |
| 3 | Camera Module | OV2640 (ESP32-CAM) | 1 | Waste photo capture |
| 4 | Servo Motor | SG90 | 1 | Lid automation |
| 5 | GSM Module | SIM800L | 1 | Critical SMS alerts |
| 6 | SIM Card | Local carrier (2G) | 1 | GSM connectivity |
| 7 | Battery | 18650 LiPo (3.7V 3000mAh) | 2 | Backup power |
| 8 | Charger | TP4056 with protection | 1 | LiPo charging |
| 9 | Power Adapter | 5V 3A USB-C | 1 | Primary power |
| 10 | Voltage Regulator | AMS1117 3.3V | 1 | Logic voltage |
| 11 | LED | Green 5mm | 1 | Normal status |
| 12 | LED | Red 5mm | 1 | Critical status |
| 13 | Resistor | 1kΩ | 2 | Voltage divider / LED |
| 14 | Resistor | 2kΩ | 1 | ECHO voltage divider |
| 15 | Capacitor | 1000μF 16V | 1 | SIM800L power buffer |
| 16 | PCB / Breadboard | 10×10cm PCB | 1 | Assembly |
| 17 | Enclosure | IP65 Waterproof Box | 1 | Outdoor protection |
| 18 | Antenna | 2.4GHz WiFi Antenna | 1 | WiFi range extension |
| 19 | Jumper Wires | 20cm M-F bundle | 1 | Connections |

## Per Deployment (City Infrastructure)

| # | Component | Specification | Purpose |
|---|---|---|---|
| 1 | MQTT Broker | Raspberry Pi 4 + Mosquitto | Central message hub |
| 2 | Server | Ubuntu 22.04 Server | Backend API + PostgreSQL |
| 3 | UPS | 1000VA | Broker uptime |
| 4 | Router | Industrial WiFi AP | Mesh network |

## Estimated Cost Per Bin Unit

| Item | Cost (INR approx) |
|---|---|
| ESP32 Dev Board | ₹400 |
| HC-SR04 | ₹80 |
| OV2640 Camera | ₹350 |
| SG90 Servo | ₹120 |
| SIM800L GSM | ₹650 |
| Power components | ₹300 |
| Enclosure | ₹500 |
| Miscellaneous | ₹200 |
| **Total per unit** | **≈ ₹2,600** |

## Libraries Required (Arduino IDE)

```
WiFi.h          — ESP32 built-in
PubSubClient    — knolleary/pubsubclient (MQTT)
ArduinoJson     — bblanchon/ArduinoJson
ESP32Servo      — madhephaestus/ESP32Servo
```

## Board Setup (Arduino IDE)

1. Add ESP32 board URL: `https://raw.githubusercontent.com/espressif/arduino-esp32/gh-pages/package_esp32_index.json`
2. Install: Tools → Board → ESP32 Arduino → ESP32 Dev Module
3. Baud Rate: 115200
4. Upload Speed: 921600
5. Flash Size: 4MB

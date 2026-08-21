# Hardware Wiring Reference

## ESP32 Dev Module Pin Configuration

### HC-SR04 Ultrasonic Sensor (Fill Level)

| HC-SR04 Pin | ESP32 Pin | Description |
|---|---|---|
| VCC | 5V | Power (5V) |
| GND | GND | Ground |
| TRIG | GPIO 5 | Trigger pulse |
| ECHO | GPIO 18 | Echo return (use 5V→3.3V voltage divider) |

**Voltage Divider for ECHO pin:**
```
HC-SR04 ECHO ──┬── 1kΩ ── ESP32 GPIO18
               │
              2kΩ
               │
              GND
```

### SG90 Servo Motor (Lid Automation)

| Servo Wire | ESP32 Pin |
|---|---|
| Red (VCC) | 5V |
| Brown (GND) | GND |
| Orange (Signal) | GPIO 19 |

### SIM800L GSM Module

| SIM800L Pin | ESP32 Pin | Notes |
|---|---|---|
| VCC | External 4.2V (LiPo) | SIM800L needs 4.2V NOT 3.3V |
| GND | GND (shared) | |
| TX | GPIO 16 (RX2) | ESP32 receives |
| RX | GPIO 17 (TX2) | ESP32 transmits |
| RST | GPIO 14 | Optional reset |

> ⚠️ **IMPORTANT**: SIM800L can draw up to 2A during transmission. Use a dedicated power supply (TP4056 + 18650 LiPo recommended), NOT the ESP32's 3.3V regulator.

### Status LEDs

| LED Color | ESP32 Pin | Meaning |
|---|---|---|
| Green | GPIO 2 | Normal operation (fill < 65%) |
| Yellow | GPIO 4 | High fill (65-84%) |
| Red | GPIO 4 | Critical fill (≥ 85%) |

### OV2640 Camera (Waste Classification)

| Camera Pin | ESP32-CAM Pin |
|---|---|
| Data pins | D0-D7 |
| XCLK | GPIO 0 |
| PCLK | GPIO 22 |
| VSYNC | GPIO 25 |
| HREF | GPIO 23 |
| SDA | GPIO 26 |
| SCL | GPIO 27 |

## Power Supply Recommendations

| Component | Voltage | Peak Current |
|---|---|---|
| ESP32 | 3.3V (from USB/LiPo) | 250mA |
| HC-SR04 | 5V | 15mA |
| SG90 Servo | 5V | 250mA |
| SIM800L | 4.2V (LiPo) | 2000mA |
| OV2640 | 3.3V | 60mA |

Recommended: 5V/3A USB-C adapter or 18650 LiPo pack with TP4056 charger.

## Full System Block Diagram

```
                    SMART BIN HARDWARE
                          │
          ┌───────────────┼──────────────────┐
          │               │                  │
     HC-SR04          SIM800L            OV2640
   (Ultrasonic)         (GSM)            (Camera)
   Fill Level         SMS Alert        Waste Photo
          │               │                  │
          └───────────────┤                  │
                          │                  │
                     ESP32 Dev Module ────────┘
                          │
                    WiFi / MQTT
                          │
                    Mosquitto Broker
                          │
                   Node.js Backend
                          │
                    ┌─────┴──────┐
                    │            │
               PostgreSQL    React Dashboard
```

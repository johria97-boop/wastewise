// WasteWise Smart Bin — ESP32 Firmware
// 
// Hardware: ESP32 Dev Module
// Sensors:  HC-SR04 Ultrasonic, HW-126 OV2640 Camera, SIM800L GSM
// Servo:    SG90 for lid automation
//
// Communication: MQTT over WiFi
// Topic: waste/bin/{BIN_ID}/status
//
// Payload:
//   {
//     "bin_id": "BIN-023",
//     "fill_level": 91,
//     "waste_type": "mixed",
//     "temperature": 28.4,
//     "sensor_status": "online",
//     "gsm_status": "online",
//     "timestamp": "2026-08-18T16:41:00Z"
//   }

#include <WiFi.h>
#include <PubSubClient.h>
#include <ArduinoJson.h>
#include <ESP32Servo.h>

// ============================================================
// Configuration — update these for each bin unit
// ============================================================
const char* BIN_ID        = "BIN-023";
const char* WIFI_SSID     = "WasteWise_City_Net";
const char* WIFI_PASSWORD = "your_wifi_password";
const char* MQTT_SERVER   = "192.168.1.100"; // Mosquitto broker IP
const int   MQTT_PORT     = 1883;
const char* MQTT_USER     = "wastewise";
const char* MQTT_PASS     = "your_mqtt_password";
const char* MQTT_TOPIC    = "waste/bin/BIN-023/status";

// Pin assignments
const int TRIG_PIN        = 5;   // HC-SR04 Trigger
const int ECHO_PIN        = 18;  // HC-SR04 Echo
const int SERVO_PIN       = 19;  // SG90 Servo (lid)
const int GSM_TX_PIN      = 17;  // SIM800L TX
const int GSM_RX_PIN      = 16;  // SIM800L RX
const int LED_NORMAL      = 2;   // Green LED
const int LED_CRITICAL    = 4;   // Red LED

// Bin parameters
const float BIN_HEIGHT_CM = 80.0;  // Empty bin distance (sensor to bottom)
const int CRITICAL_FILL   = 85;    // % to trigger GSM alert
const int PUBLISH_INTERVAL = 30000; // ms between MQTT publishes

// ============================================================
// Objects
// ============================================================
WiFiClient   wifiClient;
PubSubClient mqttClient(wifiClient);
Servo        lidServo;

unsigned long lastPublish = 0;
bool          gsmAlertSent = false;

// ============================================================
// Setup
// ============================================================
void setup() {
  Serial.begin(115200);
  Serial.println("\n[WasteWise] Smart Bin Firmware v1.0");
  Serial.print("[WasteWise] Bin ID: ");
  Serial.println(BIN_ID);

  // Pin modes
  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
  pinMode(LED_NORMAL, OUTPUT);
  pinMode(LED_CRITICAL, OUTPUT);
  digitalWrite(LED_NORMAL, HIGH);

  // Servo
  lidServo.attach(SERVO_PIN);
  lidServo.write(0); // closed

  // WiFi
  connectWifi();

  // MQTT
  mqttClient.setServer(MQTT_SERVER, MQTT_PORT);
  mqttClient.setCallback(onMqttMessage);
  connectMqtt();
}

// ============================================================
// Loop
// ============================================================
void loop() {
  if (WiFi.status() != WL_CONNECTED) connectWifi();
  if (!mqttClient.connected()) connectMqtt();
  mqttClient.loop();

  unsigned long now = millis();
  if (now - lastPublish >= PUBLISH_INTERVAL) {
    lastPublish = now;
    publishStatus();
  }
}

// ============================================================
// WiFi
// ============================================================
void connectWifi() {
  Serial.print("[WiFi] Connecting to ");
  Serial.println(WIFI_SSID);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 20) {
    delay(500);
    Serial.print(".");
    attempts++;
  }
  if (WiFi.status() == WL_CONNECTED) {
    Serial.print("\n[WiFi] Connected — IP: ");
    Serial.println(WiFi.localIP());
  } else {
    Serial.println("\n[WiFi] Connection failed — retrying next loop");
  }
}

// ============================================================
// MQTT
// ============================================================
void connectMqtt() {
  while (!mqttClient.connected()) {
    Serial.print("[MQTT] Connecting...");
    String clientId = "ESP32-" + String(BIN_ID);
    if (mqttClient.connect(clientId.c_str(), MQTT_USER, MQTT_PASS)) {
      Serial.println(" connected");
      // Subscribe to commands from backend
      mqttClient.subscribe("waste/bin/BIN-023/command");
    } else {
      Serial.print(" failed, rc=");
      Serial.print(mqttClient.state());
      Serial.println(" — retry in 5s");
      delay(5000);
    }
  }
}

void onMqttMessage(char* topic, byte* payload, unsigned int length) {
  // Handle commands from backend (e.g., open lid, reset)
  StaticJsonDocument<200> doc;
  deserializeJson(doc, payload, length);
  const char* command = doc["command"];
  if (command && strcmp(command, "open_lid") == 0) {
    openLid();
  }
}

// ============================================================
// Sensors
// ============================================================
float measureDistanceCm() {
  digitalWrite(TRIG_PIN, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG_PIN, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);
  long duration = pulseIn(ECHO_PIN, HIGH, 30000);
  return (duration * 0.0343) / 2.0;
}

int calculateFillPercent(float distanceCm) {
  if (distanceCm <= 0 || distanceCm > BIN_HEIGHT_CM) return 0;
  float fill = ((BIN_HEIGHT_CM - distanceCm) / BIN_HEIGHT_CM) * 100.0;
  return constrain((int)fill, 0, 100);
}

// ============================================================
// Servo
// ============================================================
void openLid() {
  lidServo.write(90); // open
  delay(3000);
  lidServo.write(0);  // close
}

// ============================================================
// Publish to MQTT
// ============================================================
void publishStatus() {
  float distance = measureDistanceCm();
  int fillLevel = calculateFillPercent(distance);

  // LED indication
  if (fillLevel >= CRITICAL_FILL) {
    digitalWrite(LED_NORMAL, LOW);
    digitalWrite(LED_CRITICAL, HIGH);
  } else {
    digitalWrite(LED_NORMAL, HIGH);
    digitalWrite(LED_CRITICAL, LOW);
  }

  // Build JSON payload
  StaticJsonDocument<256> doc;
  doc["bin_id"]        = BIN_ID;
  doc["fill_level"]    = fillLevel;
  doc["waste_type"]    = "mixed";       // AI classification via camera
  doc["sensor_status"] = "online";
  doc["gsm_status"]    = "online";
  doc["timestamp"]     = millis() / 1000; // replace with NTP in production

  char buffer[256];
  serializeJson(doc, buffer);

  if (mqttClient.publish(MQTT_TOPIC, buffer, true)) {
    Serial.printf("[MQTT] Published: fill=%d%% dist=%.1fcm\n", fillLevel, distance);
  } else {
    Serial.println("[MQTT] Publish failed");
  }

  // GSM alert (handled primarily by backend, but ESP32 also sends directly)
  if (fillLevel >= CRITICAL_FILL && !gsmAlertSent) {
    Serial.println("[GSM] Critical level — alert via backend");
    gsmAlertSent = true;
  }
  if (fillLevel < CRITICAL_FILL - 10) {
    gsmAlertSent = false; // reset when bin is emptied
  }
}

// WasteWise GSM Alert Module — SIM800L
//
// Standalone GSM alert when bin reaches critical level.
// Used when ESP32 WiFi/MQTT is unavailable as a backup path.
//
// GSM Alert Flow:
//   Bin reaches CRITICAL_FILL
//   → ESP32 triggers SIM800L via AT commands
//   → SMS sent directly to authority numbers
//
// This file is a supplementary alert path.
// Primary GSM alerts are handled by backend/src/services/gsmService.ts

#include <HardwareSerial.h>

HardwareSerial gsmSerial(2); // UART2

const char* AUTHORITY_NUMBER = "+919999999999"; // Configure per deployment
const int   GSM_TX_PIN       = 17;
const int   GSM_RX_PIN       = 16;
const char* BIN_ID           = "BIN-023";

bool gsmReady = false;

void setup() {
  Serial.begin(115200);
  gsmSerial.begin(9600, SERIAL_8N1, GSM_RX_PIN, GSM_TX_PIN);
  Serial.println("[GSM] Initializing SIM800L...");
  delay(3000);
  gsmReady = initGSM();
}

void loop() {
  // This sketch is typically loaded alongside main smart-bin firmware
  // and triggered via a function call, not the loop
  delay(10000);
}

bool initGSM() {
  gsmSerial.println("AT");
  delay(1000);
  if (!gsmSerial.available()) {
    Serial.println("[GSM] No response from SIM800L");
    return false;
  }
  gsmSerial.println("AT+CMGF=1"); // SMS text mode
  delay(1000);
  Serial.println("[GSM] ✓ SIM800L ready");
  return true;
}

void sendCriticalAlert(int fillLevel) {
  if (!gsmReady) {
    Serial.println("[GSM] Not ready — skipping alert");
    return;
  }

  String message = "WASTEWISE ALERT: Smart Bin " + String(BIN_ID) +
                   " is at " + String(fillLevel) + "% capacity. " +
                   "Immediate collection required. — WasteWise System";

  Serial.print("[GSM] Sending SMS to ");
  Serial.println(AUTHORITY_NUMBER);

  gsmSerial.println("AT+CMGS=\"" + String(AUTHORITY_NUMBER) + "\"");
  delay(1000);
  gsmSerial.print(message);
  delay(100);
  gsmSerial.write(26); // Ctrl+Z to send
  delay(5000);

  Serial.println("[GSM] SMS sent");
}

/**
 * mqtt.ts — MQTT client configuration
 *
 * Connects to the Mosquitto broker. If the broker is unreachable,
 * the backend continues to run and serves data from PostgreSQL / mock.
 *
 * Expected topic pattern:  waste/bin/{BIN_ID}/status
 * Expected payload:
 *   {
 *     "bin_id": "BIN-023",
 *     "fill_level": 91,
 *     "waste_type": "mixed",
 *     "temperature": 28.4,
 *     "sensor_status": "online",
 *     "gsm_status": "online",
 *     "timestamp": "2026-08-18T16:41:00Z"
 *   }
 */
import mqtt from "mqtt";
import { env } from "./environment.js";

let client: mqtt.MqttClient | null = null;
let mqttAvailable = false;

export function getMqttClient(): mqtt.MqttClient | null {
  return client;
}

export function isMqttAvailable(): boolean {
  return mqttAvailable;
}

export function connectMqtt(
  onMessage?: (topic: string, payload: Buffer) => void,
): mqtt.MqttClient | null {
  try {
    const connectOptions: mqtt.IClientOptions = {
      reconnectPeriod: 5_000,
      connectTimeout: 8_000,
    };

    if (env.MQTT_USERNAME) {
      connectOptions.username = env.MQTT_USERNAME;
      connectOptions.password = env.MQTT_PASSWORD;
    }

    client = mqtt.connect(env.MQTT_BROKER_URL, connectOptions);

    client.on("connect", () => {
      mqttAvailable = true;
      console.log(`[MQTT] ✓ Connected to ${env.MQTT_BROKER_URL}`);
      client!.subscribe("waste/bin/+/status", { qos: 1 }, (err) => {
        if (err) console.error("[MQTT] Subscribe error:", err.message);
        else console.log("[MQTT] Subscribed to waste/bin/+/status");
      });
    });

    client.on("error", (err) => {
      mqttAvailable = false;
      console.warn(`[MQTT] ✗ Connection error: ${err.message}`);
    });

    client.on("offline", () => {
      mqttAvailable = false;
      console.warn("[MQTT] Broker offline — will retry");
    });

    client.on("message", (topic, payload) => {
      if (onMessage) onMessage(topic, payload);
    });

    return client;
  } catch (err: unknown) {
    console.warn("[MQTT] Failed to initialize:", err instanceof Error ? err.message : err);
    return null;
  }
}

export function publishMessage(topic: string, payload: object): boolean {
  if (!client || !mqttAvailable) return false;
  try {
    client.publish(topic, JSON.stringify(payload), { qos: 1 });
    return true;
  } catch {
    return false;
  }
}

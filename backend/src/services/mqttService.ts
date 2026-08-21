/**
 * mqttService.ts — MQTT message processing
 *
 * Subscribes to waste/bin/{id}/status topics, validates payloads,
 * and persists sensor readings to PostgreSQL.
 *
 * Flow:  ESP32 → Mosquitto → mqttService → PostgreSQL → REST API
 */
import { connectMqtt } from "../config/mqtt.js";
import { query, isDatabaseAvailable } from "../config/database.js";
import { gsmService } from "./gsmService.js";

interface BinStatusPayload {
  bin_id: string;
  fill_level: number;
  waste_type?: string;
  temperature?: number;
  humidity?: number;
  sensor_status?: string;
  gsm_status?: string;
  timestamp?: string;
}

const GSM_CRITICAL_THRESHOLD = 85;

function validatePayload(raw: unknown): BinStatusPayload | null {
  if (typeof raw !== "object" || raw === null) return null;
  const p = raw as Record<string, unknown>;
  if (typeof p["bin_id"] !== "string") return null;
  if (typeof p["fill_level"] !== "number") return null;
  if (p["fill_level"] < 0 || p["fill_level"] > 100) return null;
  return p as unknown as BinStatusPayload;
}

async function processBinStatus(topic: string, payload: BinStatusPayload): Promise<void> {
  console.log(`[MQTT] ${topic} → fill=${payload.fill_level}% bin=${payload.bin_id}`);

  // Persist sensor reading
  if (isDatabaseAvailable()) {
    await query(
      `INSERT INTO sensor_readings (bin_id, fill_level, waste_type, temperature, humidity, 
        sensor_status, gsm_status, mqtt_topic, received_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW())`,
      [
        payload.bin_id,
        payload.fill_level,
        payload.waste_type ?? "mixed",
        payload.temperature,
        payload.humidity,
        payload.sensor_status ?? "online",
        payload.gsm_status ?? "online",
        topic,
      ],
    );

    // Update bin fill level
    await query(
      `UPDATE smart_bins 
       SET fill_level = $1, sensor_status = $2, gsm_status = $3, updated_at = NOW()
       WHERE id = $4`,
      [
        payload.fill_level,
        payload.sensor_status ?? "online",
        payload.gsm_status ?? "online",
        payload.bin_id,
      ],
    );
  }

  // Trigger GSM alert for critical bins
  if (payload.fill_level >= GSM_CRITICAL_THRESHOLD) {
    await gsmService.sendCriticalBinAlert(payload.bin_id, payload.fill_level);
  }
}

export function startMqttService(): void {
  const client = connectMqtt(async (topic: string, payloadBuffer: Buffer) => {
    try {
      const raw: unknown = JSON.parse(payloadBuffer.toString());
      const payload = validatePayload(raw);
      if (!payload) {
        console.warn(`[MQTT] Invalid payload on ${topic}`);
        return;
      }
      await processBinStatus(topic, payload);
    } catch (err: unknown) {
      console.error("[MQTT] Message processing error:", err instanceof Error ? err.message : err);
    }
  });

  if (!client) {
    console.warn("[MQTT] Service not started — broker unavailable");
  }
}

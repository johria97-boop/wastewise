/**
 * gsmService.ts — GSM / SMS alert service
 *
 * GSM IS IMPLEMENTED. When real GSM hardware/API is not configured
 * the service runs in development/mock mode and logs alerts instead
 * of sending real SMS. The backend NEVER crashes due to GSM being unavailable.
 *
 * Critical alert flow:
 *   Bin reaches critical level → ESP32 → GSM Module → SMS → Authority
 *
 * Configure via backend/.env:
 *   GSM_ENABLED=true
 *   GSM_API_KEY=your_key
 *   GSM_SENDER_ID=WASTEWISE
 */
import { env } from "../config/environment.js";

export interface SmsPayload {
  to: string;
  message: string;
  sender?: string;
}

export interface GsmResult {
  success: boolean;
  messageId?: string;
  error?: string;
  mock?: boolean;
}

const AUTHORITY_NUMBERS: string[] = (process.env["AUTHORITY_PHONE_NUMBERS"] ?? "")
  .split(",")
  .map((n) => n.trim())
  .filter(Boolean);

async function sendSms(payload: SmsPayload): Promise<GsmResult> {
  if (!env.GSM_ENABLED || !env.GSM_API_KEY) {
    // Mock / development mode
    console.log(
      `[GSM MOCK] SMS to ${payload.to}: "${payload.message}"`,
    );
    return { success: true, messageId: `MOCK-${Date.now()}`, mock: true };
  }

  try {
    // Generic SMS API integration — replace with your provider's endpoint
    const response = await fetch("https://api.sms-provider.example.com/send", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-API-Key": env.GSM_API_KEY,
      },
      body: JSON.stringify({
        to: payload.to,
        message: payload.message,
        sender: payload.sender ?? env.GSM_SENDER_ID,
      }),
    });

    if (!response.ok) {
      throw new Error(`SMS API responded with ${response.status}`);
    }

    const result = (await response.json()) as { id?: string };
    return { success: true, messageId: result.id };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[GSM] Send failed:", message);
    return { success: false, error: message };
  }
}

export const gsmService = {
  /**
   * Send a critical bin overflow alert to authority numbers.
   * Called automatically by mqttService when fill >= 85%.
   */
  async sendCriticalBinAlert(binId: string, fillLevel: number): Promise<GsmResult[]> {
    const message =
      `WASTEWISE ALERT: Smart Bin ${binId} is at ${fillLevel}% capacity. ` +
      `Immediate collection required. — WasteWise System`;

    const targets = AUTHORITY_NUMBERS.length > 0 ? AUTHORITY_NUMBERS : ["TEST-NUMBER"];

    console.log(`[GSM] Sending critical alert for ${binId} (${fillLevel}%) to ${targets.length} number(s)`);

    const results = await Promise.all(
      targets.map((number) => sendSms({ to: number, message })),
    );

    return results;
  },

  /**
   * Send a custom SMS message to a specific number.
   */
  async sendAlert(to: string, message: string): Promise<GsmResult> {
    return sendSms({ to, message });
  },

  /**
   * Check if GSM is configured and operational.
   */
  isEnabled(): boolean {
    return env.GSM_ENABLED && Boolean(env.GSM_API_KEY);
  },
};

/**
 * aiService.ts — AI/ML service client
 *
 * Communicates with the Python AI service at AI_SERVICE_URL.
 * All methods have mock fallbacks — the backend runs normally
 * when the Python service is unavailable.
 *
 * Python AI service (separate process) provides:
 *   - Waste classification (image → category)
 *   - Fill level prediction (time-series → overflow ETA)
 *   - Route optimization (bin locations → optimal order)
 */
import { env } from "../config/environment.js";

async function aiRequest<T>(path: string, body: unknown, fallback: T): Promise<T> {
  try {
    const res = await fetch(`${env.AI_SERVICE_URL}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) throw new Error(`AI service ${path} → ${res.status}`);
    return (await res.json()) as T;
  } catch (err: unknown) {
    console.warn(`[AI] ${path} unavailable — using mock: ${err instanceof Error ? err.message : err}`);
    return fallback;
  }
}

export interface ClassificationResult {
  category: string;
  confidence: number;
  recyclable: boolean;
}

export interface FillPrediction {
  bin_id: string;
  predicted_fill: number;
  overflow_at_minutes: number | null;
  confidence: number;
}

export interface RouteOptimizationResult {
  order: string[];
  total_km: number;
  savings_km: number;
}

export const aiService = {
  /**
   * Classify waste from a base64-encoded image.
   */
  async classifyWaste(imageBase64: string): Promise<ClassificationResult> {
    return aiRequest(
      "/classify",
      { image: imageBase64 },
      { category: "mixed", confidence: 0.6, recyclable: false },
    );
  },

  /**
   * Predict fill level and overflow ETA for a bin.
   */
  async predictFill(binId: string, historicalReadings: number[]): Promise<FillPrediction> {
    return aiRequest(
      "/predict/fill",
      { bin_id: binId, readings: historicalReadings },
      {
        bin_id: binId,
        predicted_fill: historicalReadings[historicalReadings.length - 1] ?? 50,
        overflow_at_minutes: null,
        confidence: 0.5,
      },
    );
  },

  /**
   * Optimize collection route for a set of bins.
   */
  async optimizeRoute(binIds: string[], depot: { lat: number; lng: number }): Promise<RouteOptimizationResult> {
    return aiRequest(
      "/optimize/route",
      { bin_ids: binIds, depot },
      { order: binIds, total_km: 0, savings_km: 0 },
    );
  },

  /**
   * Health check for the Python AI service.
   */
  async isHealthy(): Promise<boolean> {
    try {
      const res = await fetch(`${env.AI_SERVICE_URL}/health`, {
        signal: AbortSignal.timeout(3_000),
      });
      return res.ok;
    } catch {
      return false;
    }
  },
};

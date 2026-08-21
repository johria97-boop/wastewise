/**
 * analyticsService.ts — Analytics & Predictions API service
 */
import { api, type Analytics } from "./api";

export async function getAnalytics(): Promise<Analytics> {
  return api.getAnalytics();
}

export async function getPredictions() {
  return api.getPredictions();
}

export async function getSystemStatus() {
  return api.getSystemStatus();
}

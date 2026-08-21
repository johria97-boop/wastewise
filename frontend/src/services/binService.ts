/**
 * binService.ts — Smart Bin API service
 */
import { api } from "./api";
import type { SmartBin } from "@/lib/mock-data";

export async function getBins(): Promise<SmartBin[]> {
  return api.getBins();
}

export async function getBin(id: string): Promise<SmartBin | null> {
  return api.getBin(id);
}

export function getBinStatusColor(fill: number): string {
  if (fill >= 85) return "text-critical";
  if (fill >= 65) return "text-warn";
  return "text-eco";
}

export function getBinStatusLabel(fill: number): string {
  if (fill >= 85) return "Critical";
  if (fill >= 65) return "High";
  return "Normal";
}

/**
 * reportService.ts — Citizen Report API service
 */
import { api } from "./api";
import type { CitizenReport } from "@/lib/mock-data";

export async function getReports(): Promise<CitizenReport[]> {
  return api.getReports();
}

export async function createReport(
  payload: Partial<CitizenReport>,
): Promise<CitizenReport> {
  return api.createReport(payload);
}

export async function updateReport(
  id: string,
  patch: Partial<CitizenReport>,
): Promise<Partial<CitizenReport>> {
  return api.updateReport(id, patch);
}

export const PRIORITY_COLORS: Record<CitizenReport["priority"], string> = {
  critical: "text-critical",
  high: "text-warn",
  medium: "text-cyan",
  low: "text-muted-foreground",
};

export const STATUS_COLORS: Record<CitizenReport["status"], string> = {
  Submitted: "text-muted-foreground",
  "Under Review": "text-cyan",
  Assigned: "text-warn",
  "In Progress": "text-violet",
  Resolved: "text-eco",
};

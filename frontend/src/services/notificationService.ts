/**
 * notificationService.ts — Notification API service
 */
import { api } from "./api";
import type { Notification } from "@/lib/mock-data";

export async function getNotifications(): Promise<Notification[]> {
  return api.getNotifications();
}

export async function getAlerts(): Promise<Notification[]> {
  return api.getAlerts();
}

export const SEVERITY_COLORS: Record<Notification["severity"], string> = {
  critical: "text-critical",
  warning: "text-warn",
  info: "text-cyan",
};

export const SEVERITY_BG: Record<Notification["severity"], string> = {
  critical: "bg-critical/10 border-critical/30",
  warning: "bg-warn/10 border-warn/30",
  info: "bg-cyan/10 border-cyan/30",
};

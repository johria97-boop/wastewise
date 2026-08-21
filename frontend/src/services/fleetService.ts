/**
 * fleetService.ts — Fleet & Vehicle API service
 */
import { api } from "./api";
import type { Vehicle, FleetTask } from "@/lib/mock-data";

export async function getFleet(): Promise<Vehicle[]> {
  return api.getFleet();
}

export async function getVehicle(id: string): Promise<Vehicle | null> {
  return api.getVehicle(id);
}

export async function getRoutes(): Promise<FleetTask[]> {
  return api.getRoutes();
}

export const VEHICLE_STATUS_COLORS: Record<Vehicle["status"], string> = {
  "on-route": "text-eco",
  idle: "text-muted-foreground",
  maintenance: "text-critical",
  returning: "text-cyan",
};

export const TASK_PRIORITY_COLORS: Record<FleetTask["priority"], string> = {
  critical: "text-critical",
  high: "text-warn",
  medium: "text-cyan",
  low: "text-muted-foreground",
};

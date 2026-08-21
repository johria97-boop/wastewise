/**
 * models/index.ts — TypeScript type definitions mirroring PostgreSQL schema
 *
 * These types are shared across controllers, services and middleware.
 * They mirror the tables in database/schema.sql exactly.
 */

// ---------------------------------------------------------------------------
// Users & Roles
// ---------------------------------------------------------------------------

export type UserRole = "citizen" | "authority" | "fleet" | "admin";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  ward?: string;
  phone?: string;
  reward_points: number;
  active: boolean;
  created_at: Date;
  updated_at: Date;
}

// ---------------------------------------------------------------------------
// Smart Bins
// ---------------------------------------------------------------------------

export type BinStatus = "normal" | "high" | "critical";
export type WasteType = "biodegradable" | "non-biodegradable" | "mixed";

export interface SmartBin {
  id: string;
  location: string;
  zone: string;
  ward: string;
  fill_level: number;
  capacity_kg: number;
  status: BinStatus;
  waste_type: WasteType;
  sensor_status: "online" | "offline";
  gsm_status: "online" | "offline";
  last_collection: Date;
  predicted_overflow?: string;
  coordinates_x: number;
  coordinates_y: number;
  installed_at: Date;
  created_at: Date;
  updated_at: Date;
}

// ---------------------------------------------------------------------------
// Sensor Readings
// ---------------------------------------------------------------------------

export interface SensorReading {
  id: string;
  bin_id: string;
  fill_level: number;
  waste_type?: WasteType;
  temperature?: number;
  humidity?: number;
  sensor_status: string;
  gsm_status: string;
  mqtt_topic: string;
  received_at: Date;
}

// ---------------------------------------------------------------------------
// AI Predictions
// ---------------------------------------------------------------------------

export interface Prediction {
  id: string;
  bin_id: string;
  predicted_fill: number;
  predicted_overflow_at?: Date;
  confidence: number;
  model_version: string;
  created_at: Date;
}

// ---------------------------------------------------------------------------
// Citizen Reports
// ---------------------------------------------------------------------------

export type ReportStatus =
  | "Submitted"
  | "Under Review"
  | "Assigned"
  | "In Progress"
  | "Resolved";

export type ReportPriority = "low" | "medium" | "high" | "critical";

export interface CitizenReport {
  id: string;
  citizen_id: string;
  citizen_name: string;
  location: string;
  issue: string;
  priority: ReportPriority;
  status: ReportStatus;
  assigned_team?: string;
  image_url?: string;
  reported_at: Date;
  resolved_at?: Date;
  reward_points: number;
  created_at: Date;
  updated_at: Date;
}

// ---------------------------------------------------------------------------
// Fleet & Vehicles
// ---------------------------------------------------------------------------

export type VehicleStatus = "on-route" | "idle" | "maintenance" | "returning";

export interface Vehicle {
  id: string;
  registration: string;
  driver_id?: string;
  driver_name?: string;
  capacity_kg: number;
  current_load_percent: number;
  location?: string;
  status: VehicleStatus;
  assigned_route?: string;
  last_service?: Date;
  created_at: Date;
  updated_at: Date;
}

// ---------------------------------------------------------------------------
// Fleet Tasks
// ---------------------------------------------------------------------------

export type TaskPriority = "critical" | "high" | "medium" | "low";
export type TaskStatus = "pending" | "in-progress" | "collected";

export interface FleetTask {
  id: string;
  bin_id: string;
  vehicle_id?: string;
  fill_level: number;
  priority: TaskPriority;
  location: string;
  status: TaskStatus;
  estimated_arrival?: string;
  assigned_at?: Date;
  collected_at?: Date;
  created_at: Date;
  updated_at: Date;
}

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------

export interface Route {
  id: string;
  vehicle_id: string;
  task_ids: string[];
  total_km: number;
  total_minutes: number;
  optimized: boolean;
  status: "planned" | "active" | "completed";
  created_at: Date;
  updated_at: Date;
}

// ---------------------------------------------------------------------------
// Collection Records
// ---------------------------------------------------------------------------

export interface CollectionRecord {
  id: string;
  bin_id: string;
  vehicle_id: string;
  task_id: string;
  fill_at_collection: number;
  weight_kg?: number;
  collected_at: Date;
  created_at: Date;
}

// ---------------------------------------------------------------------------
// Notifications
// ---------------------------------------------------------------------------

export type NotificationType =
  | "GSM Alert"
  | "Citizen Report"
  | "Prediction Alert"
  | "Collection Assignment"
  | "System Alert";

export type NotificationSeverity = "critical" | "warning" | "info";

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  severity: NotificationSeverity;
  target_role?: string;
  target_user_id?: string;
  read: boolean;
  created_at: Date;
}

// ---------------------------------------------------------------------------
// Rewards
// ---------------------------------------------------------------------------

export interface Reward {
  id: string;
  user_id: string;
  report_id?: string;
  points: number;
  reason: string;
  awarded_at: Date;
}

// ---------------------------------------------------------------------------
// System Logs
// ---------------------------------------------------------------------------

export interface SystemLog {
  id: string;
  service: string;
  level: "info" | "warn" | "error";
  message: string;
  metadata?: Record<string, unknown>;
  created_at: Date;
}

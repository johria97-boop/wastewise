/**
 * Mock dataset shaped exactly like the PostgreSQL entities served by the
 * Node.js + Express API (smart_bins, sensor_readings, predictions,
 * citizen_reports, vehicles, fleet_tasks, routes, notifications, rewards,
 * system_logs). Swapping to the live API only requires changing src/lib/api.ts.
 */

export type BinStatus = "normal" | "high" | "critical";
export type WasteType = "biodegradable" | "non-biodegradable" | "mixed";

export type SmartBin = {
  id: string;
  location: string;
  zone: string;
  fill: number;
  status: BinStatus;
  wasteType: WasteType;
  sensor: "online" | "offline";
  gsm: "online" | "offline";
  lastCollection: string;
  predictedOverflow: string;
  capacityKg: number;
  x: number; // digital-twin map coordinates (0-100)
  y: number;
};

export type CitizenReport = {
  id: string;
  citizen: string;
  location: string;
  issue: string;
  priority: "low" | "medium" | "high" | "critical";
  status: "Submitted" | "Under Review" | "Assigned" | "In Progress" | "Resolved";
  team: string;
  date: string;
  reward: number;
};

export type Vehicle = {
  id: string;
  driver: string;
  capacity: number;
  location: string;
  status: "on-route" | "idle" | "maintenance" | "returning";
  route: string;
};

export type FleetTask = {
  id: string;
  binId: string;
  fill: number;
  priority: "critical" | "high" | "medium" | "low";
  location: string;
  status: "pending" | "in-progress" | "collected";
  eta: string;
};

export type Notification = {
  id: string;
  type: "GSM Alert" | "Citizen Report" | "Prediction Alert" | "Collection Assignment" | "System Alert";
  title: string;
  body: string;
  time: string;
  severity: "critical" | "warning" | "info";
  read: boolean;
};

export const statusOf = (fill: number): BinStatus =>
  fill >= 85 ? "critical" : fill >= 65 ? "high" : "normal";

export const bins: SmartBin[] = [
  {
    id: "BIN-023",
    location: "Sector 62 — Metro Gate 3",
    zone: "North Ward",
    fill: 91,
    status: "critical",
    wasteType: "mixed",
    sensor: "online",
    gsm: "online",
    lastCollection: "Today 11:20 AM",
    predictedOverflow: "45 minutes",
    capacityKg: 240,
    x: 62,
    y: 28,
  },
  {
    id: "BIN-041",
    location: "Sector 41 — Market Square",
    zone: "Central Ward",
    fill: 78,
    status: "high",
    wasteType: "non-biodegradable",
    sensor: "online",
    gsm: "online",
    lastCollection: "Today 09:05 AM",
    predictedOverflow: "3 hours",
    capacityKg: 240,
    x: 41,
    y: 55,
  },
  {
    id: "BIN-017",
    location: "Sector 17 — Bus Terminal",
    zone: "Central Ward",
    fill: 72,
    status: "high",
    wasteType: "mixed",
    sensor: "online",
    gsm: "online",
    lastCollection: "Yesterday 6:40 PM",
    predictedOverflow: "4 hours 20 min",
    capacityKg: 180,
    x: 25,
    y: 40,
  },
  {
    id: "BIN-031",
    location: "Sector 31 — Green Park",
    zone: "South Ward",
    fill: 54,
    status: "normal",
    wasteType: "biodegradable",
    sensor: "online",
    gsm: "online",
    lastCollection: "Today 08:15 AM",
    predictedOverflow: "9 hours",
    capacityKg: 180,
    x: 55,
    y: 74,
  },
  {
    id: "BIN-001",
    location: "Civic Center Plaza",
    zone: "Central Ward",
    fill: 38,
    status: "normal",
    wasteType: "biodegradable",
    sensor: "online",
    gsm: "online",
    lastCollection: "Today 07:30 AM",
    predictedOverflow: "14 hours",
    capacityKg: 240,
    x: 47,
    y: 46,
  },
  {
    id: "BIN-002",
    location: "Riverside Food Street",
    zone: "East Ward",
    fill: 66,
    status: "high",
    wasteType: "biodegradable",
    sensor: "online",
    gsm: "online",
    lastCollection: "Today 10:10 AM",
    predictedOverflow: "5 hours",
    capacityKg: 300,
    x: 78,
    y: 58,
  },
  {
    id: "BIN-003",
    location: "Tech Park Block C",
    zone: "East Ward",
    fill: 22,
    status: "normal",
    wasteType: "non-biodegradable",
    sensor: "online",
    gsm: "online",
    lastCollection: "Today 06:55 AM",
    predictedOverflow: "20 hours",
    capacityKg: 240,
    x: 84,
    y: 32,
  },
  {
    id: "BIN-004",
    location: "Municipal Hospital Gate",
    zone: "North Ward",
    fill: 88,
    status: "critical",
    wasteType: "non-biodegradable",
    sensor: "online",
    gsm: "online",
    lastCollection: "Yesterday 8:05 PM",
    predictedOverflow: "1 hour 10 min",
    capacityKg: 300,
    x: 33,
    y: 18,
  },
  {
    id: "BIN-055",
    location: "Old Town Bazaar",
    zone: "West Ward",
    fill: 47,
    status: "normal",
    wasteType: "mixed",
    sensor: "offline",
    gsm: "online",
    lastCollection: "Today 09:45 AM",
    predictedOverflow: "11 hours",
    capacityKg: 180,
    x: 15,
    y: 66,
  },
  {
    id: "BIN-072",
    location: "Stadium North Gate",
    zone: "West Ward",
    fill: 69,
    status: "high",
    wasteType: "non-biodegradable",
    sensor: "online",
    gsm: "online",
    lastCollection: "Today 08:50 AM",
    predictedOverflow: "4 hours",
    capacityKg: 240,
    x: 20,
    y: 82,
  },
];

export const reports: CitizenReport[] = [
  {
    id: "RPT-1042",
    citizen: "Ananya Rao",
    location: "Sector 62 — Metro Gate 3",
    issue: "Overflowing Bin",
    priority: "critical",
    status: "Assigned",
    team: "Fleet Team A",
    date: "2026-08-17",
    reward: 60,
  },
  {
    id: "RPT-1041",
    citizen: "Ravi Menon",
    location: "Old Town Bazaar",
    issue: "Illegal Dumping",
    priority: "high",
    status: "Under Review",
    team: "—",
    date: "2026-08-17",
    reward: 0,
  },
  {
    id: "RPT-1039",
    citizen: "Ananya Rao",
    location: "Green Park Lane 4",
    issue: "Mixed Waste",
    priority: "medium",
    status: "Resolved",
    team: "Fleet Team C",
    date: "2026-08-16",
    reward: 40,
  },
  {
    id: "RPT-1036",
    citizen: "Sana Iqbal",
    location: "Riverside Food Street",
    issue: "Open Waste",
    priority: "high",
    status: "In Progress",
    team: "Fleet Team B",
    date: "2026-08-16",
    reward: 0,
  },
  {
    id: "RPT-1031",
    citizen: "Ananya Rao",
    location: "Sector 41 — Market Square",
    issue: "Damaged Bin",
    priority: "medium",
    status: "Resolved",
    team: "Maintenance Unit",
    date: "2026-08-15",
    reward: 35,
  },
  {
    id: "RPT-1028",
    citizen: "Dev Sharma",
    location: "Tech Park Block C",
    issue: "Overflowing Bin",
    priority: "low",
    status: "Submitted",
    team: "—",
    date: "2026-08-15",
    reward: 0,
  },
];

export const vehicles: Vehicle[] = [
  { id: "VEH-07", driver: "R. Kapoor", capacity: 62, location: "Sector 45 Junction", status: "on-route", route: "RT-12" },
  { id: "VEH-03", driver: "M. Fernandes", capacity: 88, location: "Riverside Depot", status: "returning", route: "RT-08" },
  { id: "VEH-11", driver: "S. Bhatt", capacity: 24, location: "Central Depot", status: "idle", route: "—" },
  { id: "VEH-05", driver: "K. Nair", capacity: 0, location: "Workshop Bay 2", status: "maintenance", route: "—" },
];

export const fleetTasks: FleetTask[] = [
  { id: "TSK-311", binId: "BIN-023", fill: 91, priority: "critical", location: "Sector 62 — Metro Gate 3", status: "pending", eta: "12 min" },
  { id: "TSK-312", binId: "BIN-004", fill: 88, priority: "critical", location: "Municipal Hospital Gate", status: "pending", eta: "24 min" },
  { id: "TSK-313", binId: "BIN-041", fill: 78, priority: "high", location: "Sector 41 — Market Square", status: "pending", eta: "38 min" },
  { id: "TSK-314", binId: "BIN-017", fill: 72, priority: "high", location: "Sector 17 — Bus Terminal", status: "pending", eta: "51 min" },
  { id: "TSK-315", binId: "BIN-031", fill: 54, priority: "medium", location: "Sector 31 — Green Park", status: "pending", eta: "1 hr 06 min" },
];

export const notifications: Notification[] = [
  {
    id: "NTF-901",
    type: "GSM Alert",
    title: "BIN-023 critical — SMS dispatched",
    body: "ESP32 → GSM module → SMS delivered to North Ward control room at 16:41.",
    time: "2 min ago",
    severity: "critical",
    read: false,
  },
  {
    id: "NTF-900",
    type: "Prediction Alert",
    title: "Overflow predicted for BIN-004",
    body: "Fill prediction model expects 100% capacity within 1 hour 10 minutes.",
    time: "9 min ago",
    severity: "critical",
    read: false,
  },
  {
    id: "NTF-898",
    type: "Citizen Report",
    title: "New report RPT-1042",
    body: "Overflowing bin reported at Sector 62 — Metro Gate 3 with photo evidence.",
    time: "21 min ago",
    severity: "warning",
    read: false,
  },
  {
    id: "NTF-895",
    type: "Collection Assignment",
    title: "VEH-07 assigned route RT-12",
    body: "Optimized route covering 4 priority bins — 14.2 km, ETA 58 minutes.",
    time: "40 min ago",
    severity: "info",
    read: true,
  },
  {
    id: "NTF-890",
    type: "System Alert",
    title: "Sensor offline: BIN-055",
    body: "Ultrasonic sensor stopped publishing to MQTT topic city/bins/055/fill.",
    time: "1 hr ago",
    severity: "warning",
    read: true,
  },
];

export const fillTrend = [
  { time: "06:00", bin023: 24, bin041: 18, average: 21 },
  { time: "08:00", bin023: 41, bin041: 30, average: 33 },
  { time: "10:00", bin023: 58, bin041: 44, average: 45 },
  { time: "12:00", bin023: 68, bin041: 55, average: 52 },
  { time: "14:00", bin023: 79, bin041: 63, average: 60 },
  { time: "16:00", bin023: 91, bin041: 78, average: 68 },
];

export const fillForecast = [
  { time: "Now", actual: 68, predicted: 68 },
  { time: "+30m", actual: null as number | null, predicted: 72 },
  { time: "+1h", actual: null as number | null, predicted: 75 },
  { time: "+2h", actual: null as number | null, predicted: 78 },
  { time: "+3h", actual: null as number | null, predicted: 80 },
  { time: "+4h", actual: null as number | null, predicted: 87 },
];

export const wasteGeneration = [
  { day: "Mon", biodegradable: 820, nonBiodegradable: 610 },
  { day: "Tue", biodegradable: 910, nonBiodegradable: 640 },
  { day: "Wed", biodegradable: 760, nonBiodegradable: 705 },
  { day: "Thu", biodegradable: 980, nonBiodegradable: 590 },
  { day: "Fri", biodegradable: 1120, nonBiodegradable: 780 },
  { day: "Sat", biodegradable: 1240, nonBiodegradable: 860 },
  { day: "Sun", biodegradable: 940, nonBiodegradable: 520 },
];

export const wasteComposition = [
  { name: "Biodegradable", value: 52 },
  { name: "Recyclable", value: 26 },
  { name: "Non-Biodegradable", value: 15 },
  { name: "Hazardous", value: 7 },
];

export const collectionEfficiency = [
  { week: "W1", efficiency: 71, overflow: 9 },
  { week: "W2", efficiency: 76, overflow: 7 },
  { week: "W3", efficiency: 82, overflow: 5 },
  { week: "W4", efficiency: 87, overflow: 3 },
  { week: "W5", efficiency: 91, overflow: 2 },
];

export const citizenParticipation = [
  { month: "Mar", reports: 120, resolved: 96 },
  { month: "Apr", reports: 168, resolved: 141 },
  { month: "May", reports: 205, resolved: 180 },
  { month: "Jun", reports: 242, resolved: 219 },
  { month: "Jul", reports: 288, resolved: 262 },
  { month: "Aug", reports: 331, resolved: 305 },
];

export const fleetDistance = [
  { day: "Mon", fixed: 142, optimized: 96 },
  { day: "Tue", fixed: 138, optimized: 91 },
  { day: "Wed", fixed: 150, optimized: 104 },
  { day: "Thu", fixed: 145, optimized: 88 },
  { day: "Fri", fixed: 158, optimized: 110 },
  { day: "Sat", fixed: 164, optimized: 118 },
];

export const systemStatus = [
  { name: "ESP32 Fleet", detail: "128 nodes reporting", status: "online" as const },
  { name: "MQTT / Mosquitto", detail: "broker uptime 99.98%", status: "online" as const },
  { name: "GSM Module", detail: "SMS gateway ready", status: "online" as const },
  { name: "AI Engine", detail: "classification + prediction", status: "online" as const },
  { name: "PostgreSQL", detail: "14 tables, 2.1M rows", status: "online" as const },
  { name: "REST API", detail: "Node.js / Express", status: "online" as const },
];

export const cityStats = {
  totalBins: 128,
  criticalBins: 7,
  pendingReports: 14,
  activeTasks: 23,
  activeFleet: 14,
  citizenReports: 23,
  predictedRisks: 11,
  wasteMonitoredKg: 4800,
  recyclingRate: 63,
  collectionEfficiency: 91,
  citizenParticipation: 8420,
};

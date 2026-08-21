-- ============================================================
-- WasteWise Seed Data
-- Safe demo data — matches mock-data.ts exactly
-- Run: psql -U postgres -d wastewise_db -f seed.sql
-- ============================================================

-- Roles
INSERT INTO roles (name) VALUES ('citizen'), ('authority'), ('fleet'), ('admin')
ON CONFLICT (name) DO NOTHING;

-- Demo users (password_hash is 'demo1234' — replace with bcrypt in production)
INSERT INTO users (id, name, email, role, ward, reward_points) VALUES
  ('00000000-0000-0000-0000-000000000001', 'Ananya Rao', 'citizen@wastewise.city', 'citizen', 'North Ward', 340),
  ('00000000-0000-0000-0000-000000000002', 'Ward Officer Mehta', 'authority@wastewise.city', 'authority', 'Central Ward', 0),
  ('00000000-0000-0000-0000-000000000003', 'Driver R. Kapoor', 'fleet@wastewise.city', 'fleet', NULL, 0),
  ('00000000-0000-0000-0000-000000000004', 'System Administrator', 'admin@wastewise.city', 'admin', NULL, 0)
ON CONFLICT (email) DO NOTHING;

-- Smart bins
INSERT INTO smart_bins (id, location, zone, ward, fill_level, capacity_kg, status, waste_type, sensor_status, gsm_status, coordinates_x, coordinates_y) VALUES
  ('BIN-023', 'Sector 62 — Metro Gate 3', 'North Ward', 'North Ward', 91, 240, 'critical', 'mixed', 'online', 'online', 62, 28),
  ('BIN-041', 'Sector 41 — Market Square', 'Central Ward', 'Central Ward', 78, 240, 'high', 'non-biodegradable', 'online', 'online', 41, 55),
  ('BIN-017', 'Sector 17 — Bus Terminal', 'Central Ward', 'Central Ward', 72, 180, 'high', 'mixed', 'online', 'online', 25, 40),
  ('BIN-031', 'Sector 31 — Green Park', 'South Ward', 'South Ward', 54, 180, 'normal', 'biodegradable', 'online', 'online', 55, 74),
  ('BIN-001', 'Civic Center Plaza', 'Central Ward', 'Central Ward', 38, 240, 'normal', 'biodegradable', 'online', 'online', 47, 46),
  ('BIN-002', 'Riverside Food Street', 'East Ward', 'East Ward', 66, 300, 'high', 'biodegradable', 'online', 'online', 78, 58),
  ('BIN-003', 'Tech Park Block C', 'East Ward', 'East Ward', 22, 240, 'normal', 'non-biodegradable', 'online', 'online', 84, 32),
  ('BIN-004', 'Municipal Hospital Gate', 'North Ward', 'North Ward', 88, 300, 'critical', 'non-biodegradable', 'online', 'online', 33, 18),
  ('BIN-055', 'Old Town Bazaar', 'West Ward', 'West Ward', 47, 180, 'normal', 'mixed', 'offline', 'online', 15, 66),
  ('BIN-072', 'Stadium North Gate', 'West Ward', 'West Ward', 69, 240, 'high', 'non-biodegradable', 'online', 'online', 20, 82)
ON CONFLICT (id) DO NOTHING;

-- Vehicles
INSERT INTO vehicles (id, registration, driver_id, capacity_kg, current_load_percent, location, status, assigned_route) VALUES
  ('VEH-07', 'MH-04-AA-7777', '00000000-0000-0000-0000-000000000003', 1500, 62, 'Sector 45 Junction', 'on-route', 'RT-12'),
  ('VEH-03', 'MH-04-AA-3333', NULL, 1500, 88, 'Riverside Depot', 'returning', 'RT-08'),
  ('VEH-11', 'MH-04-AA-1111', NULL, 2000, 24, 'Central Depot', 'idle', NULL),
  ('VEH-05', 'MH-04-AA-5555', NULL, 1500, 0, 'Workshop Bay 2', 'maintenance', NULL)
ON CONFLICT (id) DO NOTHING;

-- Fleet tasks
INSERT INTO fleet_tasks (id, bin_id, fill_level, priority, location, status, estimated_arrival) VALUES
  ('TSK-311', 'BIN-023', 91, 'critical', 'Sector 62 — Metro Gate 3', 'pending', '12 min'),
  ('TSK-312', 'BIN-004', 88, 'critical', 'Municipal Hospital Gate', 'pending', '24 min'),
  ('TSK-313', 'BIN-041', 78, 'high', 'Sector 41 — Market Square', 'pending', '38 min'),
  ('TSK-314', 'BIN-017', 72, 'high', 'Sector 17 — Bus Terminal', 'pending', '51 min'),
  ('TSK-315', 'BIN-031', 54, 'medium', 'Sector 31 — Green Park', 'pending', '1 hr 06 min')
ON CONFLICT (id) DO NOTHING;

-- Citizen reports
INSERT INTO citizen_reports (id, citizen_id, citizen_name, location, issue, priority, status, assigned_team, reward_points, reported_at) VALUES
  ('RPT-1042', '00000000-0000-0000-0000-000000000001', 'Ananya Rao', 'Sector 62 — Metro Gate 3', 'Overflowing Bin', 'critical', 'Assigned', 'Fleet Team A', 60, '2026-08-17 10:00:00+05:30'),
  ('RPT-1041', NULL, 'Ravi Menon', 'Old Town Bazaar', 'Illegal Dumping', 'high', 'Under Review', NULL, 0, '2026-08-17 09:00:00+05:30'),
  ('RPT-1039', '00000000-0000-0000-0000-000000000001', 'Ananya Rao', 'Green Park Lane 4', 'Mixed Waste', 'medium', 'Resolved', 'Fleet Team C', 40, '2026-08-16 14:00:00+05:30'),
  ('RPT-1036', NULL, 'Sana Iqbal', 'Riverside Food Street', 'Open Waste', 'high', 'In Progress', 'Fleet Team B', 0, '2026-08-16 11:00:00+05:30'),
  ('RPT-1031', '00000000-0000-0000-0000-000000000001', 'Ananya Rao', 'Sector 41 — Market Square', 'Damaged Bin', 'medium', 'Resolved', 'Maintenance Unit', 35, '2026-08-15 08:00:00+05:30'),
  ('RPT-1028', NULL, 'Dev Sharma', 'Tech Park Block C', 'Overflowing Bin', 'low', 'Submitted', NULL, 0, '2026-08-15 07:00:00+05:30')
ON CONFLICT (id) DO NOTHING;

-- Rewards for citizen
INSERT INTO rewards (user_id, report_id, points, reason) VALUES
  ('00000000-0000-0000-0000-000000000001', 'RPT-1039', 40, 'Report resolved — RPT-1039'),
  ('00000000-0000-0000-0000-000000000001', 'RPT-1031', 35, 'Report resolved — RPT-1031'),
  ('00000000-0000-0000-0000-000000000001', 'RPT-1042', 60, 'Report resolved — RPT-1042')
ON CONFLICT DO NOTHING;

-- Sample notifications
INSERT INTO notifications (type, title, body, severity, target_role, read) VALUES
  ('GSM Alert', 'BIN-023 critical — SMS dispatched', 'ESP32 → GSM module → SMS delivered to North Ward control room.', 'critical', 'authority', false),
  ('Prediction Alert', 'Overflow predicted for BIN-004', 'Fill prediction model expects 100% capacity within 1 hour 10 minutes.', 'critical', NULL, false),
  ('Citizen Report', 'New report RPT-1042', 'Overflowing bin reported at Sector 62 — Metro Gate 3 with photo evidence.', 'warning', 'authority', false),
  ('Collection Assignment', 'VEH-07 assigned route RT-12', 'Optimized route covering 4 priority bins — 14.2 km, ETA 58 minutes.', 'info', 'fleet', true),
  ('System Alert', 'Sensor offline: BIN-055', 'Ultrasonic sensor stopped publishing to MQTT topic city/bins/055/fill.', 'warning', 'admin', true)
ON CONFLICT DO NOTHING;

-- Update citizen reward_points total
UPDATE users SET reward_points = 340 WHERE email = 'citizen@wastewise.city';

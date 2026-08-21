-- ============================================================
-- WasteWise Database Schema
-- PostgreSQL 14+
-- ============================================================

-- Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- ROLES (enum-style lookup)
-- ============================================================
CREATE TABLE IF NOT EXISTS roles (
  id SERIAL PRIMARY KEY,
  name VARCHAR(20) UNIQUE NOT NULL CHECK (name IN ('citizen', 'authority', 'fleet', 'admin'))
);

-- ============================================================
-- USERS
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255),
  role VARCHAR(20) NOT NULL REFERENCES roles(name) DEFAULT 'citizen',
  ward VARCHAR(100),
  phone VARCHAR(20),
  reward_points INTEGER NOT NULL DEFAULT 0,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

-- ============================================================
-- SMART BINS
-- ============================================================
CREATE TABLE IF NOT EXISTS smart_bins (
  id VARCHAR(20) PRIMARY KEY,
  location VARCHAR(200) NOT NULL,
  zone VARCHAR(100) NOT NULL,
  ward VARCHAR(100),
  fill_level INTEGER NOT NULL DEFAULT 0 CHECK (fill_level BETWEEN 0 AND 100),
  capacity_kg INTEGER NOT NULL DEFAULT 240,
  status VARCHAR(20) NOT NULL DEFAULT 'normal' CHECK (status IN ('normal', 'high', 'critical')),
  waste_type VARCHAR(30) DEFAULT 'mixed' CHECK (waste_type IN ('biodegradable', 'non-biodegradable', 'mixed')),
  sensor_status VARCHAR(20) NOT NULL DEFAULT 'offline' CHECK (sensor_status IN ('online', 'offline')),
  gsm_status VARCHAR(20) NOT NULL DEFAULT 'offline' CHECK (gsm_status IN ('online', 'offline')),
  last_collection TIMESTAMPTZ,
  predicted_overflow VARCHAR(50),
  coordinates_x NUMERIC(6,2),
  coordinates_y NUMERIC(6,2),
  installed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_bins_status ON smart_bins(status);
CREATE INDEX IF NOT EXISTS idx_bins_zone ON smart_bins(zone);
CREATE INDEX IF NOT EXISTS idx_bins_fill ON smart_bins(fill_level DESC);

-- ============================================================
-- SENSOR READINGS (time-series)
-- ============================================================
CREATE TABLE IF NOT EXISTS sensor_readings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  bin_id VARCHAR(20) NOT NULL REFERENCES smart_bins(id) ON DELETE CASCADE,
  fill_level INTEGER NOT NULL CHECK (fill_level BETWEEN 0 AND 100),
  waste_type VARCHAR(30),
  temperature NUMERIC(5,2),
  humidity NUMERIC(5,2),
  sensor_status VARCHAR(20),
  gsm_status VARCHAR(20),
  mqtt_topic VARCHAR(200),
  received_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_readings_bin_id ON sensor_readings(bin_id);
CREATE INDEX IF NOT EXISTS idx_readings_time ON sensor_readings(received_at DESC);

-- ============================================================
-- WASTE CLASSIFICATIONS (AI output)
-- ============================================================
CREATE TABLE IF NOT EXISTS waste_classifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  bin_id VARCHAR(20) REFERENCES smart_bins(id),
  image_url VARCHAR(500),
  category VARCHAR(50) NOT NULL,
  confidence NUMERIC(4,3),
  recyclable BOOLEAN DEFAULT FALSE,
  model_version VARCHAR(20),
  classified_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- PREDICTIONS (AI fill forecasts)
-- ============================================================
CREATE TABLE IF NOT EXISTS predictions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  bin_id VARCHAR(20) NOT NULL REFERENCES smart_bins(id) ON DELETE CASCADE,
  predicted_fill INTEGER NOT NULL CHECK (predicted_fill BETWEEN 0 AND 100),
  predicted_overflow_at TIMESTAMPTZ,
  confidence NUMERIC(4,3),
  model_version VARCHAR(20) DEFAULT '1.0',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_predictions_bin ON predictions(bin_id);
CREATE INDEX IF NOT EXISTS idx_predictions_time ON predictions(created_at DESC);

-- ============================================================
-- CITIZEN REPORTS
-- ============================================================
CREATE TABLE IF NOT EXISTS citizen_reports (
  id VARCHAR(20) PRIMARY KEY,
  citizen_id UUID REFERENCES users(id),
  citizen_name VARCHAR(100) NOT NULL,
  location VARCHAR(200) NOT NULL,
  issue VARCHAR(100) NOT NULL,
  priority VARCHAR(20) NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'critical')),
  status VARCHAR(30) NOT NULL DEFAULT 'Submitted' CHECK (status IN ('Submitted', 'Under Review', 'Assigned', 'In Progress', 'Resolved')),
  assigned_team VARCHAR(100),
  image_url VARCHAR(500),
  reported_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resolved_at TIMESTAMPTZ,
  reward_points INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_reports_status ON citizen_reports(status);
CREATE INDEX IF NOT EXISTS idx_reports_priority ON citizen_reports(priority);
CREATE INDEX IF NOT EXISTS idx_reports_citizen ON citizen_reports(citizen_id);

-- ============================================================
-- VEHICLES
-- ============================================================
CREATE TABLE IF NOT EXISTS vehicles (
  id VARCHAR(20) PRIMARY KEY,
  registration VARCHAR(20) UNIQUE NOT NULL,
  driver_id UUID REFERENCES users(id),
  capacity_kg INTEGER NOT NULL DEFAULT 1000,
  current_load_percent INTEGER NOT NULL DEFAULT 0 CHECK (current_load_percent BETWEEN 0 AND 100),
  location VARCHAR(200),
  status VARCHAR(30) NOT NULL DEFAULT 'idle' CHECK (status IN ('on-route', 'idle', 'maintenance', 'returning')),
  assigned_route VARCHAR(20),
  last_service TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_vehicles_status ON vehicles(status);

-- ============================================================
-- FLEET TASKS
-- ============================================================
CREATE TABLE IF NOT EXISTS fleet_tasks (
  id VARCHAR(20) PRIMARY KEY,
  bin_id VARCHAR(20) NOT NULL REFERENCES smart_bins(id),
  vehicle_id VARCHAR(20) REFERENCES vehicles(id),
  fill_level INTEGER NOT NULL,
  priority VARCHAR(20) NOT NULL DEFAULT 'medium' CHECK (priority IN ('critical', 'high', 'medium', 'low')),
  location VARCHAR(200) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in-progress', 'collected')),
  estimated_arrival VARCHAR(30),
  assigned_at TIMESTAMPTZ,
  collected_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_tasks_status ON fleet_tasks(status);
CREATE INDEX IF NOT EXISTS idx_tasks_priority ON fleet_tasks(priority);

-- ============================================================
-- ROUTES
-- ============================================================
CREATE TABLE IF NOT EXISTS routes (
  id VARCHAR(20) PRIMARY KEY,
  vehicle_id VARCHAR(20) NOT NULL REFERENCES vehicles(id),
  task_ids TEXT[], -- array of fleet_task ids
  total_km NUMERIC(8,2),
  total_minutes INTEGER,
  optimized BOOLEAN DEFAULT FALSE,
  status VARCHAR(20) NOT NULL DEFAULT 'planned' CHECK (status IN ('planned', 'active', 'completed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- COLLECTION RECORDS
-- ============================================================
CREATE TABLE IF NOT EXISTS collection_records (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  bin_id VARCHAR(20) NOT NULL REFERENCES smart_bins(id),
  vehicle_id VARCHAR(20) NOT NULL REFERENCES vehicles(id),
  task_id VARCHAR(20) REFERENCES fleet_tasks(id),
  fill_at_collection INTEGER NOT NULL,
  weight_kg NUMERIC(8,2),
  collected_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_collections_bin ON collection_records(bin_id);
CREATE INDEX IF NOT EXISTS idx_collections_time ON collection_records(collected_at DESC);

-- ============================================================
-- NOTIFICATIONS
-- ============================================================
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  type VARCHAR(50) NOT NULL,
  title VARCHAR(200) NOT NULL,
  body TEXT NOT NULL,
  severity VARCHAR(20) NOT NULL DEFAULT 'info' CHECK (severity IN ('critical', 'warning', 'info')),
  target_role VARCHAR(20),
  target_user_id UUID REFERENCES users(id),
  read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notifications_read ON notifications(read);
CREATE INDEX IF NOT EXISTS idx_notifications_role ON notifications(target_role);
CREATE INDEX IF NOT EXISTS idx_notifications_time ON notifications(created_at DESC);

-- ============================================================
-- REWARDS
-- ============================================================
CREATE TABLE IF NOT EXISTS rewards (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id),
  report_id VARCHAR(20) REFERENCES citizen_reports(id),
  points INTEGER NOT NULL CHECK (points > 0),
  reason VARCHAR(200) NOT NULL,
  awarded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_rewards_user ON rewards(user_id);

-- ============================================================
-- SYSTEM LOGS
-- ============================================================
CREATE TABLE IF NOT EXISTS system_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  service VARCHAR(50) NOT NULL,
  level VARCHAR(10) NOT NULL DEFAULT 'info' CHECK (level IN ('info', 'warn', 'error')),
  message TEXT NOT NULL,
  metadata JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_logs_service ON system_logs(service);
CREATE INDEX IF NOT EXISTS idx_logs_level ON system_logs(level);
CREATE INDEX IF NOT EXISTS idx_logs_time ON system_logs(created_at DESC);

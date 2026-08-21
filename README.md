# WasteWise — AI Smart City Waste Management Platform

A full-stack smart city waste management system powered by IoT, AI, and real-time data. WasteWise connects smart bins, GSM alerts, AI predictions, and optimised fleet routing into a unified platform for citizens, authorities, fleet operators, and administrators.

---

## Problem Statement

Urban waste management suffers from inefficient fixed-schedule collections, overflowing bins, no citizen engagement, and no real-time visibility. WasteWise solves this with smart IoT bins, predictive AI, and role-based dashboards.

## Solution

- **Smart Bins** — HC-SR04 ultrasonic sensors report fill levels every 30 seconds via MQTT
- **AI Engine** — Predicts overflow times and classifies waste types from camera images
- **GSM Alerts** — Critical bins trigger instant SMS alerts to authority via SIM800L
- **Fleet Routing** — AI-optimised collection routes reduce vehicle distance by ~35%
- **Four Dashboards** — Citizen, Authority, Fleet, Admin with role-based access
- **Digital Twin** — Real-time city-scale visualization of all bins and fleet

---

## Architecture

```
                    WASTEWISE
                        │
              ┌─────────┴─────────┐
              │                   │
          FRONTEND             HARDWARE
          React SPA              ESP32
          port 5173         ┌─────┼─────┐
              │              │     │     │
              │          Sensor Camera GSM
              │              │
              │             MQTT
              │              │
              ▼              ▼
          Node.js + Express (port 5000)
                  │
        ┌─────────┼──────────┐
        │         │          │
        ▼         ▼          ▼
   PostgreSQL  Python AI   MQTT/GSM
```

---

## Technology Stack

### Frontend
- React 19 + TypeScript
- Vite 6 (SPA)
- TanStack Router v1 (file-based routing)
- TanStack Query v5
- Tailwind CSS v4
- shadcn/ui + Radix UI
- Recharts

### Backend
- Node.js + Express + TypeScript
- PostgreSQL 16 + pg
- MQTT (mqtt.js + Mosquitto)
- JWT authentication
- tsx (hot reload)

### Hardware
- ESP32 Dev Module
- HC-SR04 Ultrasonic Sensor
- OV2640 Camera
- SG90 Servo Motor
- SIM800L GSM Module
- Eclipse Mosquitto MQTT Broker

### AI / ML
- Python FastAPI service (separate)
- Waste classification (image → category)
- Fill level prediction (time-series)
- Route optimization

---

## Project Structure

```
wastewise/
├── frontend/          ← React SPA (port 5173)
├── backend/           ← Express API (port 5000)
├── hardware/          ← ESP32 + GSM firmware
├── docs/              ← Architecture & API docs
├── scripts/           ← Database utilities
├── docker-compose.yml ← Full stack Docker
├── package.json       ← Root workspace scripts
└── README.md
```

---

## Quick Start

### Option A — Run everything from root

```bash
# 1. Clone and install
git clone <repo-url>
cd wastewise
npm install

# 2. Install all packages (frontend + backend)
npm run install:all

# 3. Configure environment
cp frontend/.env.example frontend/.env
cp backend/.env.example  backend/.env

# 4. Start both servers
npm run dev
```

- Frontend: **http://localhost:5173**
- Backend API: **http://localhost:5000/api**

### Option B — Run separately

**Frontend**
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

**Backend**
```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

---

## Environment Variables

### Frontend (`frontend/.env`)

| Variable | Default | Description |
|---|---|---|
| `VITE_API_URL` | `http://localhost:5000/api` | Backend API URL |

### Backend (`backend/.env`)

| Variable | Default | Description |
|---|---|---|
| `PORT` | `5000` | Server port |
| `JWT_SECRET` | (required) | JWT signing secret |
| `DB_HOST` | `localhost` | PostgreSQL host |
| `DB_PORT` | `5432` | PostgreSQL port |
| `DB_NAME` | `wastewise_db` | Database name |
| `DB_USER` | `postgres` | Database user |
| `DB_PASSWORD` | — | Database password |
| `MQTT_BROKER_URL` | `mqtt://localhost:1883` | Mosquitto broker |
| `AI_SERVICE_URL` | `http://localhost:8000` | Python AI service |
| `GSM_ENABLED` | `false` | Enable real SMS |
| `GSM_API_KEY` | — | SMS provider key |
| `AUTHORITY_PHONE_NUMBERS` | — | Comma-separated SMS targets |
| `FRONTEND_URL` | `http://localhost:5173` | CORS allowed origin |

---

## Database Setup

```bash
# Create database
psql -U postgres -c "CREATE DATABASE wastewise_db;"

# Apply schema
psql -U postgres -d wastewise_db -f backend/database/schema.sql

# Seed demo data
psql -U postgres -d wastewise_db -f backend/database/seed.sql
```

> ℹ️ The backend works **without PostgreSQL** — it serves mock data automatically when DB is unavailable.

---

## MQTT Setup (Mosquitto)

```bash
# Install
sudo apt install mosquitto mosquitto-clients

# Start broker
sudo systemctl start mosquitto

# Test subscription
mosquitto_sub -h localhost -t "waste/bin/#" -v
```

---

## AI Integration

The Python AI service runs separately and is accessed via `AI_SERVICE_URL`. The backend has clean mock fallbacks for all AI endpoints:
- `POST /classify` — Waste classification
- `POST /predict/fill` — Fill level forecasting
- `POST /optimize/route` — Route optimization

---

## GSM Integration

Configure `GSM_ENABLED=true` and provide `GSM_API_KEY` + `AUTHORITY_PHONE_NUMBERS` in `backend/.env`. In development mode (`GSM_ENABLED=false`), SMS alerts are logged to console instead.

---

## Hardware

See [hardware/README.md](hardware/README.md) for full hardware setup, wiring, firmware upload, and MQTT configuration.

---

## API Endpoints

| Method | Path | Auth | Description |
|---|---|---|---|
| `POST` | `/api/auth/login` | — | Login |
| `GET` | `/api/bins` | — | All smart bins |
| `GET` | `/api/bins/:id` | — | Single bin |
| `GET` | `/api/reports` | Optional | Citizen reports |
| `POST` | `/api/reports` | Required | Submit report |
| `GET` | `/api/fleet` | authority+ | Fleet vehicles |
| `GET` | `/api/routes` | authority+ | Fleet tasks |
| `POST` | `/api/routes/optimize` | authority+ | Optimize route |
| `GET` | `/api/analytics` | — | Analytics data |
| `GET` | `/api/analytics/system-status` | — | System health |
| `GET` | `/api/predictions` | — | Fill predictions |
| `GET` | `/api/predictions/:binId` | — | Bin prediction |
| `GET` | `/api/rewards/me` | citizen | My points |
| `GET` | `/api/notifications` | Required | Notifications |

---

## Demo Credentials

| Role | Email | Password |
|---|---|---|
| Citizen | citizen@wastewise.city | demo1234 |
| Authority | authority@wastewise.city | demo1234 |
| Fleet Operator | fleet@wastewise.city | demo1234 |
| Admin | admin@wastewise.city | demo1234 |

Demo login works **without a database** — all data is served from mock/seed data.

---

## Mock Data Mode

When any service is unavailable, the application displays **DEMO DATA** in the UI. This applies to:
- PostgreSQL → mock bins, reports, fleet
- MQTT → no real-time sensor updates
- Python AI → mock predictions
- GSM → console logging instead of SMS

---

## Troubleshooting

| Issue | Solution |
|---|---|
| `npm run dev` fails | Run `npm run install:all` first |
| Frontend blank screen | Check browser console, verify `frontend/.env` |
| Backend won't start | Check `backend/.env`, port 5000 not in use |
| DB connection error | Backend serves mock data — this is expected without DB |
| MQTT errors | Backend continues without MQTT |
| Login fails | Use demo credentials above |

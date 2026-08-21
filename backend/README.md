# WasteWise Backend API

Node.js + Express + TypeScript REST API for the WasteWise smart city waste management platform.
Authentication is handled by Supabase Auth, and app data uses Supabase Postgres through the existing SQL controllers.

## Quick Start

```bash
npm install
cp .env.example .env
npm run dev
```

API starts at **http://localhost:5000**

The backend works **without PostgreSQL, MQTT, or GSM** — all services degrade gracefully and mock data is served.

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| `PORT` | `5000` | Server port |
| `JWT_SECRET` | (required in prod) | JWT signing secret |
| `DATABASE_URL` | - | Supabase Postgres pooler connection string |
| `SUPABASE_URL` | - | Supabase project URL |
| `SUPABASE_ANON_KEY` | - | Supabase anon public key for token verification |
| `AUTHORITY_SIGNUP_EMAILS` | - | Comma-separated emails allowed to use the authority role |
| `ADMIN_SIGNUP_EMAILS` | - | Comma-separated emails allowed to use the admin role |
| `DB_HOST` | `localhost` | PostgreSQL host fallback |
| `DB_PORT` | `5432` | PostgreSQL port |
| `DB_NAME` | `wastewise_db` | Database name |
| `DB_USER` | `postgres` | DB user |
| `DB_PASSWORD` | — | DB password |
| `MQTT_BROKER_URL` | `mqtt://localhost:1883` | Mosquitto broker |
| `AI_SERVICE_URL` | `http://localhost:8000` | Python AI service |
| `GSM_ENABLED` | `false` | Enable real SMS |
| `GSM_API_KEY` | — | SMS provider API key |
| `AUTHORITY_PHONE_NUMBERS` | — | Comma-separated authority numbers |
| `FRONTEND_URL` | `http://localhost:5173` | CORS allowed origin |

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start with tsx watch (hot reload) |
| `npm run build` | Compile to dist/ |
| `npm run start` | Run compiled dist/server.js |
| `npm run type-check` | TypeScript type checking |

## API Endpoints

| Method | Path | Description |
|---|---|---|
| `POST` | `/api/auth/login` | Login with email/password |
| `POST` | `/api/auth/logout` | Logout |
| `GET` | `/api/auth/me` | Current user |
| `GET` | `/api/bins` | All smart bins |
| `GET` | `/api/bins/:id` | Single bin |
| `GET` | `/api/reports` | Citizen reports |
| `POST` | `/api/reports` | Submit report |
| `PUT` | `/api/reports/:id` | Update report |
| `GET` | `/api/fleet` | Fleet vehicles |
| `GET` | `/api/fleet/:id` | Single vehicle |
| `GET` | `/api/routes` | Fleet tasks |
| `POST` | `/api/routes/optimize` | Optimize route |
| `GET` | `/api/analytics` | Analytics data |
| `GET` | `/api/analytics/system-status` | Service health |
| `GET` | `/api/predictions` | Fill predictions |
| `GET` | `/api/predictions/:binId` | Predict specific bin |
| `GET` | `/api/rewards/me` | My reward points |
| `GET` | `/api/notifications` | Notifications |

## Supabase Setup

Use the Supabase SQL editor to run `database/schema.sql`, then optionally run `database/seed.sql`.
See `../docs/supabase-setup.md` for auth allow-list and environment setup.

## Demo Accounts

| Role | Email | Password |
|---|---|---|
| Citizen | citizen@wastewise.city | demo1234 |
| Authority | authority@wastewise.city | demo1234 |
| Fleet | fleet@wastewise.city | demo1234 |
| Admin | admin@wastewise.city | demo1234 |

## Integration Architecture

```
ESP32 → MQTT/Mosquitto → mqttService.ts → PostgreSQL
                                        → gsmService.ts → SMS (Authority)
                                        → notificationService.ts

REST API ← React Frontend
         ← Python AI Service (AI_SERVICE_URL)
```

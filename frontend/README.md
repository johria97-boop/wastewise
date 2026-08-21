# WasteWise Frontend

React 19 + Vite + TanStack Router SPA for the WasteWise smart city waste management platform.

## Quick Start

```bash
npm install
npm run dev
```

Opens at **http://localhost:5173**

## Environment

```bash
cp .env.example .env
```

| Variable | Default | Description |
|---|---|---|
| `VITE_API_URL` | `http://localhost:5000/api` | Backend API base URL |

When the backend is offline, all screens automatically fall back to **demo/mock data** (labelled DEMO DATA in the UI).

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start Vite dev server on port 5173 |
| `npm run build` | Type-check + production build |
| `npm run preview` | Preview production build locally |
| `npm run lint` | ESLint |
| `npm run format` | Prettier |

## Routes

| Path | Description |
|---|---|
| `/` | Landing page |
| `/login` | Role-based login |
| `/app/overview` | Role dashboard redirect |
| `/app/bins` | Smart Bin management |
| `/app/reports` | Citizen reports |
| `/app/fleet` | Fleet management |
| `/app/analytics` | Analytics charts |
| `/app/ai` | AI intelligence |
| `/app/twin` | Digital twin |
| `/app/notifications` | Alerts & notifications |
| `/app/rewards` | Citizen rewards |
| `/app/settings` | User settings |

## Demo Credentials

| Role | Email |
|---|---|
| Citizen | citizen@wastewise.city |
| Authority | authority@wastewise.city |
| Fleet Operator | fleet@wastewise.city |
| Admin | admin@wastewise.city |

Password for all demo accounts: `demo1234`

# WasteWise API Reference

Base URL: `http://localhost:5000/api`

All responses return JSON. Authenticated endpoints require `Authorization: Bearer <token>`.

## Authentication

### POST /api/auth/login
```json
{
  "email": "citizen@wastewise.city",
  "password": "demo1234",
  "role": "citizen"
}
```
Response:
```json
{
  "token": "eyJhbGci...",
  "user": { "id": "...", "name": "Ananya Rao", "email": "...", "role": "citizen" }
}
```

### GET /api/auth/me
Returns current authenticated user.

---

## Smart Bins

### GET /api/bins
Returns all bins sorted by fill level descending.
```json
{
  "data": [
    { "id": "BIN-023", "location": "...", "fill_level": 91, "status": "critical", ... }
  ],
  "source": "database|mock",
  "demo": true
}
```

### GET /api/bins/:id
Returns single bin by ID.

### POST /api/bins (admin only)
Create a new bin record.

### PUT /api/bins/:id (admin/authority)
Update bin status or fill level.

---

## Reports

### GET /api/reports
Returns all citizen reports.

### POST /api/reports (authenticated)
Submit a new report.
```json
{
  "location": "Sector 62",
  "issue": "Overflowing Bin",
  "priority": "critical",
  "image_url": "https://..."
}
```

### PUT /api/reports/:id (authority/admin)
Update report status or assign team.

---

## Fleet

### GET /api/fleet (authority+)
Returns all vehicles with driver info.

### GET /api/fleet/:id (authority+)
Single vehicle details.

### PUT /api/fleet/:id/status (fleet/admin)
Update vehicle status.

---

## Routes

### GET /api/routes (authority+)
Returns all pending fleet tasks.

### POST /api/routes/optimize (authority+)
Optimize collection route.
```json
{
  "taskIds": ["TSK-311", "TSK-312"],
  "depot": { "x": 50, "y": 50 }
}
```
Returns optimized stop order with ETA and distances.

### PUT /api/routes/:id/status (fleet/admin)
Update task status (pending → in-progress → collected).

---

## Analytics

### GET /api/analytics
Returns full analytics dataset:
- fillTrend, wasteGeneration, wasteComposition
- collectionEfficiency, cityStats

### GET /api/analytics/system-status
Returns health status of all services:
- PostgreSQL, MQTT, AI Engine, GSM

---

## Predictions

### GET /api/predictions
Returns stored fill predictions.

### GET /api/predictions/:binId
Requests on-demand prediction from AI service for a specific bin.

---

## Rewards

### GET /api/rewards/me (citizen)
Returns authenticated citizen's total points and history.

### POST /api/rewards/award (admin/authority)
Award points to a user for a resolved report.

---

## Notifications

### GET /api/notifications (authenticated)
Returns notifications for the user's role.

### PUT /api/notifications/:id/read (authenticated)
Mark a notification as read.

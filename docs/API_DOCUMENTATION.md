# AgriVision AI – REST API Documentation

> **Architecture Scope**: Shared FastAPI backend contract for the **React + Vite Web Application** and the **Flutter + Dart Mobile Application**, backed by **Supabase Auth**, **Supabase PostgreSQL (with RLS)**, and **Supabase Storage**.

---

## 1. Authentication & Security

- Both Web and Flutter clients authenticate users via **Supabase Auth** and pass the access token in every protected request:
  ```http
  Authorization: Bearer <supabase_access_token>
  ```
- FastAPI verifies the JWT against Supabase Auth (`/auth/v1/user`) and forwards the caller's token to PostgREST so **Row Level Security (RLS)** enforces user-level data isolation in PostgreSQL.
- `SUPABASE_SERVICE_ROLE_KEY` is never exposed to Web or Flutter clients.
- Missing Supabase or Weather API credentials return `HTTP 503 Service Unavailable` rather than fabricated fallback data.

---

## 2. Implemented Endpoints (`/api/v1`)

| Method & Path | Auth | Purpose |
| --- | --- | --- |
| `GET /` | Public | Basic service metadata |
| `GET /api/v1/health` | Public | Backend + Supabase Auth connectivity status |
| `GET /api/v1/auth/me` | Bearer JWT | Authenticated user profile & role from `public.profiles` |
| `PATCH /api/v1/auth/me` | Bearer JWT | Update `full_name` and `location` |
| `GET /api/v1/dashboard/summary` | Bearer JWT | Real counts (`total_scans`, `healthy_scans`, `diseases_detected`, `high_risk_alerts`, `total_plants`, `unread_notifications`) |
| `GET /api/v1/dashboard/analytics?days=7` | Bearer JWT | Real scan trends (`daily_trends`), `distribution`, and `top_diseases` |
| `GET /api/v1/plants` | Bearer JWT | List user's plant records from `public.plants` |
| `POST /api/v1/plants` | Bearer JWT | Create a new plant record |
| `DELETE /api/v1/plants/{plant_id}` | Bearer JWT | Delete a user's plant record |
| `GET /api/v1/scans` | Bearer JWT | List user's scan history joined with `disease_records` |
| `POST /api/v1/scans` | Bearer JWT | Persist scan & `scan_images` metadata (`model_status: "awaiting_model"`) |
| `GET /api/v1/diseases/analytics` | Bearer JWT | Real severity counts, top diseases, and alerts from `public.disease_records` |
| `GET /api/v1/recommendations` | Bearer JWT | List persisted `public.recommendations` |
| `PATCH /api/v1/recommendations/{id}` | Bearer JWT | Toggle recommendation `is_completed` |
| `GET /api/v1/notifications` | Bearer JWT | List user's `public.notifications` |
| `PATCH /api/v1/notifications/{id}/read` | Bearer JWT | Mark notification as read |
| `GET /api/v1/weather/risk?location=` | Bearer JWT | Live weather-based disease risk via configured Weather API (`503` if unconfigured) |

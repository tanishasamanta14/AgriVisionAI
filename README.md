# AgriVision AI – Smart Plant Health Monitoring & Disease Detection System

AgriVision AI is a full-stack AI-powered agriculture web platform that helps growers and farmers identify crops, diagnose leaf diseases using **Google Gemini Vision AI**, track plot health and care logs, monitor live weather-driven fungal disease risk, and chat with a context-aware **AI Agronomist**.

## Live Deployment (Vercel)

- **Web App**: https://agrivision-ai-six.vercel.app
- **API Health Check**: https://agrivision-ai-six.vercel.app/api/v1/health
- **Interactive API Docs (Swagger UI)**: https://agrivision-ai-six.vercel.app/docs

## Key Features

- **Gemini Vision AI Plant Scanning (`/scan`)**: Upload via drag-and-drop, file browser, or live camera capture modal (with front/rear flip & mobile `capture="environment"` fallback). Analyzes leaf photos via the Google GenAI Interactions API (`gemini-3.5-flash-lite` with automatic fallback to `gemini-4-hydrogen` and `gemini-3.1-flash-lite`) to return structured crop identification, health/severity status, confidence score, affected leaf area %, and tailored care recommendations persisted to Supabase.
- **Interactive AI Agronomist Chatbot (`/ai-assistant`)**: Multi-turn Gemini chat grounded in the signed-in grower's tracked plants, recent scan diagnoses, and live local weather risk, complete with starter prompts, animated **Thinking** indicator, formatted responses, one-click handoff from scan results, and a synced **Actionable Care Plan** checklist.
- **Live Weather & Fungal Disease Risk (`/weather-risk` & Dashboard)**: Real-time weather telemetry powered out of the box by **Open-Meteo** (no API key required; optional OpenWeatherMap override), **Use My Location** GPS detection with reverse geocoding, quick city presets, fungal disease risk scoring, field action guidance, 24-hour outlook, and shared `WeatherContext` caching so weather stays intact across route transitions until refreshed.
- **My Plants & Quick Care Logs (`/my-plants`)**: Create, edit, search, filter, and delete tracked crops/plots with confirmation modals, plus one-click timestamped care logs (`+ Watered`, `+ Fertilized`, `+ Neem / Fungicide`, `+ Pruned`) and custom field observations.
- **Health History, Filtering & Reports (`/history`)**: Filter scans by crop, severity, date range (`7/30/90` days), or search text, inspect individual scan results via modal or deep link (`?scan=`), export filtered data as **CSV**, or generate clean **Print / Save PDF** farm health reports.
- **Unified Top-Bar Notification Center**: Numeric unread count badge on the header bell, clickable notifications that mark read and route directly to their target screen (such as opening a specific scan result), plus **Mark all read**, single-item **Delete**, and **Clear all** actions.
- **Protected Authentication, RLS & Demo Access (`/login`)**: All inner portal routes require authentication (`ProtectedRoute`), with automatic Supabase JWT refresh & 401 session recovery, strict PostgreSQL Row-Level Security (RLS) with isolated `is_demo` records, and a demo-only **Auto-Fill Demo Account** button for quick evaluation.
- **Fluid Motion & Responsive Shell**: GPU-composited scroll reveals, scroll-driven progress indicator, WCAG 2.2.2 ambient motion pause control, `@starting-style` modal/popover/toast transitions, persistent sidebar/header `<Outlet />` shell, and unified `max-w-7xl` inner layouts with zero horizontal shift.

## Tech Stack

- **Frontend**: React 19, Vite 8, Tailwind CSS 4, React Router 7, Recharts, Lucide React, `@supabase/supabase-js`
- **Backend**: Python 3.12, FastAPI, Pydantic Settings, `google-genai` (Interactions API), `httpx`, `pytest`
- **Database & Auth**: Supabase (PostgreSQL + Auth + Storage + Row-Level Security)
- **Weather Telemetry**: Open-Meteo (default, zero API key) + BigDataCloud reverse geocoding (+ optional OpenWeatherMap)
- **Hosting**: Vercel Services (`frontend` Vite SPA + `backend` FastAPI serverless function)

## Project Architecture

```text
AgriVisionAI/
├── frontend/                     # React + Vite + Tailwind CSS + Lucide React
│   ├── public/
│   ├── src/
│   │   ├── assets/               # Hero and supported crop imagery
│   │   ├── components/
│   │   │   ├── dashboard/        # NotificationPopover, PlantDetailModal, ScanResultModal, Charts, Banners
│   │   │   ├── motion/           # Reveal, AnimatedCounter
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/              # AuthContext, WeatherContext, ToastContext
│   │   ├── data/                 # Supported crop library metadata
│   │   ├── layouts/              # MainLayout, DashboardLayout
│   │   ├── lib/                  # Supabase client
│   │   ├── pages/                # Landing, Login, Dashboard, MyPlants, ScanPlant, HealthHistory, WeatherRisk, AIAssistant, PlantLibrary, Profile
│   │   └── services/             # Same-origin / dev API client (api.js)
│   ├── .env.example
│   └── package.json
├── backend/                      # Python + FastAPI REST API
│   ├── app/
│   │   ├── api/                  # health, auth, ai, dashboard, plants, scans, diseases, recommendations, notifications, weather
│   │   ├── core/                 # config, JWT auth verification
│   │   ├── schemas/              # Pydantic request/response models
│   │   ├── services/
│   │   │   ├── ai/               # gemini_service.py (Vision diagnosis & Agronomist chat)
│   │   │   ├── supabase_service.py
│   │   │   ├── weather_service.py
│   │   │   ├── demo_seed_data.py
│   │   │   └── local_demo_service.py
│   │   └── main.py
│   ├── scripts/                  # seed_demo_account.py (--seed / --reset / --remove)
│   ├── tests/                    # pytest API, auth, demo, weather, plants, notifications & AI tests
│   ├── .env.example
│   └── requirements.txt
├── supabase/
│   └── migrations/               # PostgreSQL schema, RLS policies & demo isolation migrations
├── docs/                         # Architecture & phase documentation
├── .vercelignore                 # Excludes local .env files, venv, node_modules, caches from deploys
└── vercel.json                   # Vercel Services config (Vite frontend + FastAPI backend)
```

## Core API Endpoints (`/api/v1`)

| Domain | Endpoints |
|---|---|
| Health | `GET /health` |
| Auth & Profile | `GET /auth/me`, `PATCH /auth/me`, `POST /auth/demo-login` *(dev only)* |
| Dashboard | `GET /dashboard/summary`, `GET /dashboard/analytics` |
| Plants | `GET /plants`, `POST /plants`, `PATCH /plants/{plant_id}`, `DELETE /plants/{plant_id}` |
| Scans & Vision AI | `GET /scans`, `POST /scans`, `POST /scans/analyze` |
| Diseases & AI Chat | `GET /diseases/analytics`, `POST /ai/chat` |
| Recommendations | `GET /recommendations`, `PATCH /recommendations/{recommendation_id}` |
| Notifications | `GET /notifications`, `PATCH /notifications/read-all`, `PATCH /notifications/{notification_id}/read`, `DELETE /notifications/{notification_id}`, `DELETE /notifications` |
| Weather & Risk | `GET /weather/risk` *(supports `?location=...` or `?lat=...&lon=...`)* |

## Prerequisites

- **Node.js** `v20+` (verified with `v24.19.0`) & **npm** (`11.17.0`)
- **Python** `3.12+` (verified with `3.12.10`)
- **Git** (`2.55.0+`)

## Environment Setup

### 1. Backend Setup (FastAPI)

Create and activate the Python virtual environment inside `backend/`:

```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
```

> **Note:** On Windows systems where standalone `pip.exe` is restricted by Application Control policies, always invoke `python -m pip` (or `.\venv\Scripts\python.exe -m pip`).

Copy and configure backend environment variables:

```powershell
Copy-Item .env.example .env
```

Required / optional variables in `backend/.env`:
- `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` — Supabase project credentials
- `GEMINI_API_KEY` — Google AI Studio key for Gemini Vision leaf analysis & AI Agronomist chat
- `GEMINI_MODEL` *(optional, defaults to `gemini-3.5-flash-lite`)*
- `WEATHER_API_KEY` & `WEATHER_API_BASE_URL` *(optional; when omitted, live Open-Meteo telemetry is used automatically)*
- `ALLOWED_ORIGINS` — comma-separated frontend origins

### 2. Frontend Setup (React + Vite)

```powershell
cd frontend
npm install
Copy-Item .env.example .env
```

Configure `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `frontend/.env` (and `VITE_API_BASE_URL=http://127.0.0.1:8001` for local dev).

> **Security Note:** Never store `SUPABASE_SERVICE_ROLE_KEY`, `GEMINI_API_KEY`, or other private secrets in `frontend/.env` or commit `.env` files to Git. Production builds automatically resolve API requests via same-origin `/api/v1/...`.

## Running the Application Locally

### Start Backend Server

From `backend/`:

```powershell
.\venv\Scripts\python.exe -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8001
```

- API Root: `http://127.0.0.1:8001/`
- Health Check: `http://127.0.0.1:8001/api/v1/health`
- Interactive Docs (Swagger UI): `http://127.0.0.1:8001/docs`

### Start Frontend Dev Server

From `frontend/`:

```powershell
npm run dev
```

- Frontend URL: `http://localhost:5173`

### Optional: Seed or Reset the Isolated Demo Account

With `APP_ENV=development` and `ENABLE_DEMO_MODE=true`, you can seed or reset `demo@agrivision.ai` (Alex Green — 5 plants, 24 scans, 6 disease records, isolated via `is_demo = true` under RLS):

```powershell
cd backend
$env:APP_ENV='development'; $env:ENABLE_DEMO_MODE='true'
.\venv\Scripts\python.exe scripts\seed_demo_account.py --seed   # or --reset / --remove
```

## Verification & Testing

### Backend Tests (`pytest`)

From `backend/`:

```powershell
.\venv\Scripts\python.exe -m pytest -v
```

### Frontend Lint & Production Build

From `frontend/`:

```powershell
npm run lint
npm run build
```

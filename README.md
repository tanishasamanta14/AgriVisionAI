<div align="center">

# 🌿 AgriVision AI

### Take a Photo. Heal Your Crop.

**AI-powered plant health monitoring, disease detection & weather-smart farm care — in English, हिन्दी and বাংলা.**

[![Live Demo](https://img.shields.io/badge/🌐_Live_Demo-agrivision--ai--six.vercel.app-166534?style=for-the-badge)](https://agrivision-ai-six.vercel.app)
[![API Docs](https://img.shields.io/badge/📘_API_Docs-Swagger_UI-22C55E?style=for-the-badge)](https://agrivision-ai-six.vercel.app/docs)
[![Health](https://img.shields.io/badge/💚_API_Health-/api/v1/health-0B3B1E?style=for-the-badge)](https://agrivision-ai-six.vercel.app/api/v1/health)

![React](https://img.shields.io/badge/React_19-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite_8-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS_4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=flat-square&logo=fastapi&logoColor=white)
![Python](https://img.shields.io/badge/Python_3.12-3776AB?style=flat-square&logo=python&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=flat-square&logo=supabase&logoColor=white)
![Gemini](https://img.shields.io/badge/Google_Gemini-8E75B2?style=flat-square&logo=googlegemini&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=flat-square&logo=vercel&logoColor=white)

</div>

---

## 📑 Table of Contents

- [✨ Overview](#-overview)
- [🚀 Key Features](#-key-features)
- [🧭 Pages at a Glance](#-pages-at-a-glance)
- [🛠️ Tech Stack](#️-tech-stack)
- [🏗️ Architecture](#️-architecture)
- [🔌 API Endpoints](#-api-endpoints)
- [⚙️ Getting Started](#️-getting-started)
- [🧪 Testing & Quality](#-testing--quality)
- [🔐 Security](#-security)
- [☁️ Deployment](#️-deployment)

---

## ✨ Overview

AgriVision AI is a **farmer-first, full-stack web platform** designed so that even first-time or low-literacy users can protect their harvest. Point a camera at any leaf and get a **plain-language diagnosis, severity colors, and step-by-step cure plan** — grounded in your own plots and **live local weather**.

> 🌱 **Design principles:** big tactile buttons · traffic-light health colors (🟢 healthy · 🟡 watch · 🔴 urgent) · real crop photography · zero jargon · every screen available in **3 languages**.

---

## 🚀 Key Features

### 🔬 AI Crop Doctor
| Feature | Details |
|---|---|
| **Gemini Vision Leaf Scan** | Upload, drag-and-drop, or use the **live camera** (front/rear flip). Returns crop ID, disease, severity, confidence %, affected area % and tailored care steps. Model chain: `gemini-3.5-flash-lite` → `gemini-4-hydrogen` → `gemini-3.1-flash-lite`. |
| **AI Agronomist Chat** | Multi-turn Gemini chat that **knows your plants, recent scans and live weather**. Animated *Thinking…* indicator, one-tap starter questions, and replies in your chosen language. |
| **Actionable Care Plan** | Scan results auto-create a checklist of care tasks with progress tracking. |

### 🌦️ Live Weather & Disease Risk
- Real-time **Open-Meteo** telemetry (no API key needed; optional OpenWeatherMap override) with **GPS “Use My Location”** + reverse geocoding.
- **Dynamic animated weather illustrations** — golden sun, crescent moon & stars, partly cloudy, overcast, fog, drizzle, rain, snow, and ⚡ thunderstorms — adapting to **day vs night**, including the 24-hour outlook (moonlit cards after sunset).
- Fungal disease **risk meter**, spray/irrigation/leaf-check advice, and localized condition labels.
- Weather persists across page switches until you refresh.

### 🌍 Fully Multilingual (EN · हिन्दी · বাংলা)
- Language switcher on the **Landing Page**, **Login Page** and **Profile & Settings**.
- Everything translates: menus, notifications, charts, reports, **brief CSV / print tables**, **PDF reports**, weather conditions, crop names, disease names, demo data, and **AI replies**.

### 🧑‍🌾 Farm Management
- **My Plants** — create / edit / search / delete plots, 1-tap care logs (💧 Watered · 🌿 Fertilized · 🧴 Neem · ✂️ Pruned).
- **Health History** — filter by crop, severity & date; concise **brief table** for all logs and **detailed individual PDF reports** (current plant state + numbered action plan).
- **Plant Library** — visual encyclopedia of 10 supported crops with disease watch-lists.
- **Notification Center** — unread badge, click-to-route, mark all read, delete & clear all.

### 🔐 Auth, Security & Demo Access
- Supabase Auth with email verification, **forgot / reset password**, profile photo upload.
- **Protected routes** (`ProtectedRoute`) and PostgreSQL **Row-Level Security** with isolated `is_demo` records.
- One-click **Auto-Fill Demo Account** for instant evaluation.

### ⚡ Smooth, Accessible UX & Discoverability
- Fluid scroll reveals, popover / modal / toast transitions, animated counters, and `prefers-reduced-motion` support.
- **Interactive UI components** — draggable & keyboard-accessible **Leaf Comparison Slider** (`LeafCompareSlider`) on `/scan` and animated 3-icon **Empty State** cards (`EmptyStateCard`) across the portal.
- **Accessibility & Outdoor Readability** — global `:focus-visible` green focus rings, `40px–44px` mobile touch targets, crisp sunlight-readable labels, and accessible chart summaries.
- **Session data cache** (`FarmDataProvider`) + idle route preloading → instant tab switching with zero re-fetch flicker.
- **SEO & AI Discoverability** — `sitemap.xml`, `robots.txt`, `llms.txt`, and Open Graph / Twitter Card metadata with a custom `1200×630` social preview (`og-image.jpg`).
- Code-splitting with `React.lazy`, WebP imagery, `0` lint warnings.

---

## 🧭 Pages at a Glance

| Route | Purpose |
|---|---|
| `/` | Landing page with language switcher, features, FAQ |
| `/login` | Sign in · Create account · Forgot password · Demo auto-fill |
| `/dashboard` | KPIs, AI detection analytics, plants needing attention, live weather card |
| `/my-plants` | Manage crop plots & quick care logs |
| `/scan` | Gemini Vision leaf scanner, camera capture & interactive leaf compare slider |
| `/history` | Scan logbook, filters, brief CSV / print & detailed PDF |
| `/weather-risk` | Live weather, risk meter, farm advice, 24-hour outlook |
| `/ai-assistant` | AI Crop Doctor chat + care-plan checklist |
| `/plant-library` | Crop encyclopedia |
| `/profile` | Profile, avatar, language, °C/°F, password |

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 19 · Vite 8 · Tailwind CSS 4 · React Router 7 · Recharts · Lucide React |
| **Backend** | Python 3.12 · FastAPI · Pydantic Settings · `google-genai` · `httpx` · `pytest` |
| **Database & Auth** | Supabase (PostgreSQL · Auth · Storage · RLS) |
| **AI** | Google Gemini (Vision + Chat via Interactions API) |
| **Weather** | Open-Meteo (default) · BigDataCloud reverse geocoding · optional OpenWeatherMap |
| **Hosting** | Vercel Services (Vite SPA + FastAPI serverless) |

---

## 🏗️ Architecture

```mermaid
flowchart LR
    U[👩‍🌾 Farmer<br/>Browser / Phone] --> FE[React + Vite SPA]
    FE -->|Supabase JS| AUTH[(Supabase Auth)]
    FE -->|/api/v1| BE[FastAPI Backend]
    BE --> DB[(PostgreSQL + RLS)]
    BE --> ST[(Storage: plant-scans)]
    BE --> GEM[Google Gemini<br/>Vision + Chat]
    BE --> WX[Open-Meteo<br/>Weather API]
```

```text
AgriVisionAI/
├── frontend/                 # React + Vite SPA
│   ├── public/               # robots.txt · sitemap.xml · llms.txt · og-image.jpg · favicon.svg
│   └── src/
│       ├── components/       # dashboard/, weather/ (WeatherIcon), ui/ (EmptyStateCard, LeafCompareSlider),
│       │                     # motion/, Navbar, LanguageTogglePill …
│       ├── context/          # Auth, Weather, Preferences (i18n), FarmData (session cache), Toast
│       ├── i18n/             # translations.js (app) · landingTranslations.js (landing & login)
│       ├── layouts/          # MainLayout, DashboardLayout
│       ├── pages/            # Landing, Login, Dashboard, MyPlants, ScanPlant, HealthHistory,
│       │                     # WeatherRisk, AIAssistant, PlantLibrary, Profile, ResetPassword
│       ├── services/         # API client
│       └── utils/            # scanReportPdf, route preloading
├── backend/                  # FastAPI REST API
│   ├── app/{api,core,schemas,services}/
│   ├── scripts/              # seed_demo_account.py
│   └── tests/                # pytest suite (21 tests)
├── supabase/migrations/      # Schema, storage, RLS & demo isolation
├── docs/
└── vercel.json               # Vercel Services (frontend + backend)
```

---

## 🔌 API Endpoints

Base path: `/api/v1`

| Domain | Endpoints |
|---|---|
| **Health** | `GET /health` |
| **Auth & Profile** | `GET /auth/me` · `PATCH /auth/me` · `POST /auth/demo-login` *(dev only)* |
| **Dashboard** | `GET /dashboard/summary` · `GET /dashboard/analytics` |
| **Plants** | `GET/POST /plants` · `PATCH/DELETE /plants/{id}` |
| **Scans & Vision AI** | `GET/POST /scans` · `POST /scans/analyze` |
| **Diseases & AI Chat** | `GET /diseases/analytics` · `POST /ai/chat` |
| **Recommendations** | `GET /recommendations` · `PATCH /recommendations/{id}` |
| **Notifications** | `GET /notifications` · `PATCH /notifications/read-all` · `PATCH /notifications/{id}/read` · `DELETE /notifications/{id}` · `DELETE /notifications` |
| **Weather & Risk** | `GET /weather/risk?location=…` or `?lat=…&lon=…&language=en\|hi\|bn` |

---

## ⚙️ Getting Started

### Prerequisites
- **Node.js** 20+ & npm · **Python** 3.12+ · **Git**
- A free **Supabase** project and a **Google AI Studio** (Gemini) API key

### 1️⃣ Backend

```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
```

| Variable | Description |
|---|---|
| `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` | Supabase credentials |
| `GEMINI_API_KEY` | Gemini Vision & chat |
| `GEMINI_MODEL` | *(optional)* default `gemini-3.5-flash-lite` |
| `WEATHER_API_KEY`, `WEATHER_API_BASE_URL` | *(optional)* OpenWeatherMap override |
| `ALLOWED_ORIGINS` | Comma-separated frontend origins |

```powershell
.\venv\Scripts\python.exe -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8001
```

### 2️⃣ Frontend

```powershell
cd frontend
npm install
Copy-Item .env.example .env   # set VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY, VITE_API_BASE_URL
npm run dev                   # http://localhost:5173
```

### 3️⃣ Database
Apply the SQL files in [`supabase/migrations`](supabase/migrations) (`0001` → `0004`) to your Supabase project.

### 4️⃣ (Optional) Seed the demo account
```powershell
cd backend
$env:APP_ENV='development'; $env:ENABLE_DEMO_MODE='true'
.\venv\Scripts\python.exe scripts\seed_demo_account.py --seed   # or --reset / --remove
```
Creates `demo@agrivision.ai` (Alex Green · 5 plants · 24 scans) isolated via `is_demo = true`.

---

## 🧪 Testing & Quality

```powershell
# Backend (21 tests)
cd backend; .\venv\Scripts\python.exe -m pytest -v

# Frontend lint (0 warnings) & production build
cd frontend; npm run lint; npm run build
```

---

## 🔐 Security

- Never commit `.env` files; **never** expose `SUPABASE_SERVICE_ROLE_KEY` or `GEMINI_API_KEY` to the frontend.
- All data access is guarded by **Supabase JWT verification** and **Row-Level Security**.
- Demo login is disabled in production; demo data is isolated from real accounts.

---

## ☁️ Deployment

Deployed on **Vercel Services** (`vercel.json`): the Vite frontend and FastAPI backend ship together with same-origin `/api/v1` routing.

```powershell
npx vercel deploy --prod --yes
```

---

<div align="center">

**Made with 💚 for farmers — Grow Smarter. Live Greener.**

</div>

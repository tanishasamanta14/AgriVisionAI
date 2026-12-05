# AgriVision AI – Smart Plant Health Monitoring & Disease Detection System

AgriVision AI is a full-stack AI-powered agriculture web platform designed to help farmers and users identify plants, vegetables, and crops, detect plant diseases, monitor plant health, and receive intelligent agricultural recommendations.

## Live Deployment (Vercel)

- **Web App**: https://agrivision-ai-six.vercel.app
- **API Health Check**: https://agrivision-ai-six.vercel.app/api/v1/health
- **Interactive API Docs (Swagger UI)**: https://agrivision-ai-six.vercel.app/docs

## Project Architecture

```text
AgriVisionAI/
├── frontend/             # React + Vite + Tailwind CSS + Lucide React
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── layouts/
│   │   ├── pages/
│   │   └── services/
│   ├── .env.example
│   └── package.json
├── backend/              # Python + FastAPI REST API
│   ├── app/
│   │   ├── api/
│   │   ├── core/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── services/
│   │   │   └── ai/
│   │   ├── utils/
│   │   └── main.py
│   ├── tests/
│   ├── .env.example
│   └── requirements.txt
├── ai-datasets/          # Datasets (ignored by Git)
├── ai-models/            # Trained model weights (ignored by Git)
├── docs/                 # Architecture & phase documentation
└── vercel.json           # Vercel Services config (Vite frontend + FastAPI backend)
```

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

Configure backend environment variables:

```powershell
Copy-Item .env.example .env
```

### 2. Frontend Setup (React + Vite)

```powershell
cd frontend
npm install
Copy-Item .env.example .env
```

> **Security Note:** Never store `SUPABASE_SERVICE_ROLE_KEY` or other private keys in `frontend/.env`.

## Running the Application

### Start Backend Server

From `backend/` (with `venv` activated or using `.\venv\Scripts\python.exe`):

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

## Running Backend Tests

From `backend/`:

```powershell
.\venv\Scripts\python.exe -m pytest
```

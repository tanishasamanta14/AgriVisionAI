# AgriVision AI – REST API Documentation

> **Architecture Scope**: Shared backend API contract for the **React + Vite Web Application** and the **Flutter + Dart Mobile Application**. Both clients consume this single FastAPI backend, Supabase PostgreSQL database, Supabase Auth, Supabase Storage, and AI/ML inference pipeline.

---

## 1. Architecture Principles (Web & Flutter Integration)

1. **Single Source of Truth**: All business logic, AI inference, severity scoring, weather risk calculations, and database writes live in the FastAPI backend—never exclusively in React or Flutter.
2. **Versioned Endpoints**: All functional endpoints use the `/api/v1` prefix to preserve backward compatibility as mobile and web clients evolve independently.
3. **Consistent JSON Envelope**:
   - Standard success responses return structured JSON payloads with predictable field names (`snake_case`).
   - Standard error responses return FastAPI's structured JSON error format (`{"detail": "..."}` or structured error objects in later phases).
4. **Stateless Token Authentication (Phase 3+)**:
   - Both React and Flutter authenticate users via **Supabase Auth** and send the resulting JWT access token in every protected request:
     ```http
     Authorization: Bearer <supabase_access_token>
     ```
   - `SUPABASE_SERVICE_ROLE_KEY` remains strictly on the FastAPI backend and is never embedded in Web or Flutter client bundles.
5. **Cross-Client Image Upload & Sync (Phase 5+)**:
   - Both Web (`FormData`) and Flutter (`http.MultipartRequest` / `dio.MultipartFile`) upload plant images via `multipart/form-data`.
   - Uploaded images are stored in **Supabase Storage**, and scan records are persisted in **Supabase PostgreSQL** with Row Level Security (RLS) so scan history stays synchronized across Web and Mobile.
6. **Backward Compatibility Policy**:
   - Never remove or rename existing response keys under `/api/v1`.
   - New capabilities are added as optional response fields or new versioned routes (`/api/v2/...` only for breaking changes).

---

## 2. Base URLs

| Environment | Base URL | Notes |
| --- | --- | --- |
| Local Development | `http://127.0.0.1:8001` | Configured via `BACKEND_PORT` in `backend/.env` |
| API Version Prefix | `/api/v1` | Appended to base URL for all versioned endpoints |
| Android Emulator (Flutter) | `http://10.0.2.2:8001` | Maps to host `127.0.0.1:8001` during local mobile dev |
| Interactive OpenAPI Docs | `http://127.0.0.1:8001/docs` | Auto-generated Swagger UI |

---

## 3. Implemented Endpoints (Current – Phase 1–3)

### 3.1 `GET /` — Service Metadata
Returns basic service identification and the health endpoint path.

- **Authentication**: Public (None required)
- **Response (`200 OK`)**:
```json
{
  "service": "AgriVision AI API",
  "version": "0.1.0",
  "health_endpoint": "/api/v1/health"
}
```

---

### 3.2 `GET /api/v1/health` — Backend Health Check
Verifies API availability, active version, and environment mode. Used by the Web frontend and mobile clients to verify backend connectivity.

- **Authentication**: Public (None required)
- **Headers**: `Accept: application/json`

#### Example Requests

**cURL:**
```bash
curl -X GET "http://127.0.0.1:8001/api/v1/health" \
  -H "Accept: application/json"
```

**JavaScript (React Web):**
```javascript
const response = await fetch(`${API_BASE_URL}/api/v1/health`, {
  method: 'GET',
  headers: { Accept: 'application/json' },
});
const data = await response.json();
```

**Dart (Flutter Mobile):**
```dart
import 'dart:convert';
import 'package:http/http.dart' as http;

Future<Map<String, dynamic>> checkHealth(String baseUrl) async {
  final response = await http.get(
    Uri.parse('$baseUrl/api/v1/health'),
    headers: {'Accept': 'application/json'},
  );
  if (response.statusCode != 200) {
    throw Exception('Health check failed: ${response.statusCode}');
  }
  return jsonDecode(response.body) as Map<String, dynamic>;
}
```

#### Example Response (`200 OK`)
```json
{
  "status": "healthy",
  "service": "AgriVision AI API",
  "version": "0.1.0",
  "environment": "production",
  "timestamp": "2026-12-05T14:26:44.791861+00:00",
  "supabase": "connected"
}
```

---

### 3.3 `GET /api/v1/auth/me` — Verify Supabase JWT & Return User Profile
Verifies a Supabase Auth JWT access token sent via `Authorization: Bearer <supabase_access_token>` and returns the authenticated user's profile and role from `public.profiles` (enforcing Supabase RLS).

- **Authentication**: Required (`Authorization: Bearer <supabase_access_token>`)
- **Headers**: `Accept: application/json`, `Authorization: Bearer <supabase_access_token>`
- **Response (`200 OK`)**:
```json
{
  "id": "11111111-1111-1111-1111-111111111111",
  "email": "grower@example.com",
  "full_name": "Aarav Patel",
  "role": "user",
  "location": "Green Valley Plot",
  "avatar_url": null,
  "created_at": "2026-12-05T19:50:00+00:00",
  "updated_at": "2026-12-05T19:50:00+00:00"
}
```
- **Error Responses**: `401 Unauthorized` when missing, invalid, or expired token; `503 Service Unavailable` if Supabase credentials are not configured.

---

## 4. Planned Endpoint Contracts (Upcoming Phases 4–11)

> **Status**: Planned architecture specifications for upcoming phases. Not yet implemented in the Phase 1–3 backend.

| Phase | Method & Path | Auth Role | Purpose |
| --- | --- | --- | --- |
| Phase 4 | `GET /api/v1/dashboard/summary` | `user` | Aggregated user scan metrics and recent plant health alerts |
| Phase 5 | `POST /api/v1/plants/identify` | `user` | `multipart/form-data` image upload for plant/crop identification |
| Phase 6–8 | `POST /api/v1/scans/analyze` | `user` | Full plant ID, disease detection, severity scoring, and AI recommendations |
| Phase 9 | `GET /api/v1/weather/risk` | `user` | Location-based weather disease risk forecast |
| Phase 10 | `GET /api/v1/scans` & `GET /api/v1/scans/{scan_id}` | `user` | Paginated scan history synced across Web & Flutter |
| Phase 11 | `GET /api/v1/admin/overview` & `/api/v1/admin/users` | `admin` | System analytics, model oversight, and user management |

### Standard Multipart Image Upload Pattern (for Phase 5+ Web & Flutter)
When image inference endpoints are introduced in Phase 5+:
- **Content-Type**: `multipart/form-data`
- **Field name**: `image` (JPEG/PNG/WEBP file)
- **Optional metadata fields**: `latitude`, `longitude`, `crop_hint`, `notes`
- **Auth Header**: `Authorization: Bearer <supabase_access_token>`

---

## 5. CORS & Mobile Client Notes
- **Web Clients**: CORS is configured via `ALLOWED_ORIGINS` in `backend/.env` (default: `http://localhost:5173,http://127.0.0.1:5173`).
- **Flutter Native Mobile Clients**: Native iOS/Android HTTP clients do not enforce browser CORS, so they connect directly to the FastAPI URL over HTTPS in production (or `10.0.2.2:8001` on Android Emulator / LAN IP on physical devices during development).

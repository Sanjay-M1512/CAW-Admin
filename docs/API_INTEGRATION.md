# Admin Portal API Integration Contract

Base URL: `VITE_API_BASE_URL` (default `http://localhost:5000/api/v1`).

## Integrated Endpoints (from `Backend/app/routes/admin_routes.py`)

| Module | Method | Path | Permission |
|--------|--------|------|------------|
| Auth | `POST` | `/auth/login` | Public (frontend rejects non-`admin` roles) |
| Auth | `POST` | `/auth/refresh` | Refresh JWT (auto single-flight interceptor) |
| Auth | `POST` | `/auth/logout` | Access JWT |
| Auth | `GET` | `/auth/me` | Active user |
| Auth | `POST` | `/auth/forgot-password` | Public |
| Auth | `POST` | `/auth/change-password` | Active user |
| Profile | `PUT` | `/users/profile` | Active user (`full_name`, `phone`, `profile_image_url`) |
| Dashboard | `GET` | `/admin/dashboard` | Admin |
| Users | `GET` | `/admin/users?role=&search=&page=&limit=` | Admin |
| Users | `GET` | `/admin/users/:user_id` | Admin |
| Users | `PATCH` | `/admin/users/:user_id/status` | Admin (`active` / `inactive` / `suspended`, audited) |
| Teams | `GET` | `/admin/teams?search=&page=&limit=` | Admin (read-only) |
| Teams | `GET` | `/admin/teams/:team_id` | Admin (read-only) |
| Grounds | `GET` / `POST` | `/admin/grounds` | Admin |
| Grounds | `PUT` | `/admin/grounds/:ground_id` | Admin |
| Grounds | `PATCH` | `/admin/grounds/:ground_id/status` | Admin |
| Monitoring | `GET` | `/admin/stations` | Admin |
| Monitoring | `GET` | `/admin/engine/analyses` | Admin |
| Monitoring | `GET` | `/admin/engine/health` | Admin |
| Monitoring | `GET` | `/admin/system/health` | Admin |
| Audit | `GET` | `/admin/audit-logs` | Admin (read-only) |

## Documented Backend Dependencies (Not Invented)
1. **Climate Improvement Information CRUD**: No `/admin/climate` endpoint exists in the Flask backend; UI displays an honest unavailable notice.
2. **Historical Monthly Registration / Growth / Team-wise Player Analytics**: Dashboard returns current counts only; unavailable charts are clearly marked instead of fabricating historical data.
3. **Team Create/Edit/Deactivate & Member List for Admin**: `GET /admin/teams` and `GET /admin/teams/:id` are read-only with member counts.
4. **HttpOnly Cookie Auth**: Backend issues Bearer JWTs (`access_token` + `refresh_token`); portal stores them in `sessionStorage` with automatic single-flight refresh and server-side logout revocation.
5. **Per-Stage Live Engine Telemetry**: Overall engine health and execution history are available; per-stage real-time status is not emitted yet.

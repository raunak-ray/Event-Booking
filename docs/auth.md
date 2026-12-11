# Authentication & Route Protection

This document summarizes the Phase 1 authentication architecture across the Express backend and Next.js frontend.

## Overview

- **Backend (`backend/`)**: Class-based modular monolith (`AuthController`, `AuthService`, `AuthRepository`, `AuthMiddleware`) backed by PostgreSQL + Drizzle ORM, `bcrypt` password hashing, Zod request validation, and `jsonwebtoken` (HS256) stored in an `HttpOnly` cookie (`ticketry_session`) and returned as a JWT.
- **Frontend (`frontend/`)**: Next.js 16 App Router with `shadcn/ui`, `react-hook-form` + `zod` inline field validation, `sonner` toasts, `axios` + TanStack React Query hooks, a `/api/*` rewrite proxy to Express, and `src/proxy.ts` for route protection.

## Auth Request & Cookie Flow

```mermaid
sequenceDiagram
  actor User
  participant UI as Next.js Auth UI (/auth)
  participant Proxy as Next.js Rewrite (/api/*)
  participant API as Express AuthController
  participant Svc as AuthService + AuthRepository
  participant DB as PostgreSQL (users)

  User->>UI: Submit Login or Register form
  UI->>UI: Validate inputs with RHF + Zod
  UI->>Proxy: POST /api/auth/login or /register
  Proxy->>API: Forward request to Express (:5000)
  API->>API: validate(schema) checks req.body
  API->>Svc: login() or register()
  Svc->>DB: Query or insert user (bcrypt hash/compare)
  DB-->>Svc: User row
  Svc-->>API: PublicUser + HS256 JWT (sub, name, email, role)
  API-->>Proxy: 200/201 JSON + Set-Cookie: ticketry_session (HttpOnly)
  Proxy-->>UI: Forward JSON + Set-Cookie to browser
  UI->>UI: Show Sonner toast & redirect by role (/admin or /)
```

## Route Protection & Role Routing

```mermaid
flowchart TD
  Req[Incoming Page Request] --> Proxy[Next.js 16 src/proxy.ts]

  Proxy -->|"/ (Public)"| AllowPublic[Allow without login]

  Proxy -->|"/admin/*"| CheckAdmin{Valid session?}
  CheckAdmin -->|No| RedirectAuth["Redirect -> /auth?redirect=/admin"]
  CheckAdmin -->|role = user| RedirectHome["Redirect -> /"]
  CheckAdmin -->|role = admin| AllowAdmin[Allow Admin Page]

  Proxy -->|"/my-bookings, /bookings, /profile"| CheckUser{Valid session?}
  CheckUser -->|No| RedirectUserAuth["Redirect -> /auth?redirect=..."]
  CheckUser -->|Yes| AllowUser[Allow Protected User Page]

  Proxy -->|"/auth"| CheckSignedIn{Already signed in?}
  CheckSignedIn -->|role = admin| RedirectAdmin["Redirect -> /admin"]
  CheckSignedIn -->|role = user| RedirectUserHome["Redirect -> /"]
  CheckSignedIn -->|No| ShowAuth[Render Login / Register Tabs]
```

## Key Endpoints & Files

### Backend (`backend/src/`)
| Endpoint | Guard | Purpose |
| --- | --- | --- |
| `POST /api/auth/register` | `validate(registerSchema)` | Creates `user` account (rejects duplicate email with `409`), sets `ticketry_session` cookie |
| `POST /api/auth/login` | `validate(loginSchema)` | Verifies credentials with `bcrypt`, sets `ticketry_session` cookie |
| `POST /api/auth/logout` | — | Clears `ticketry_session` cookie |
| `GET /api/auth/me` | `authMiddleware.authenticate` | Reads Bearer token or `ticketry_session` cookie, sets `req.user` without a DB lookup |

- **Password rules (`registerSchema`)**: min 8 characters, at least 1 uppercase letter, 1 number, and 1 special character.
- **Validation middleware**: [validate.middleware.ts](../backend/src/middleware/validate.middleware.ts) validates `body` (default), `query` (using `Object.defineProperty` for Express 5), or `params`.

### Frontend (`frontend/src/`)
- **Proxy & Auth API**: [next.config.ts](../frontend/next.config.ts) forwards `/api/:path*` to `BACKEND_URL`; [axios.ts](../frontend/src/lib/axios.ts) and [auth.api.ts](../frontend/src/api/auth.api.ts) define the `auth` API object.
- **React Query Hooks**: [useLogin.ts](../frontend/src/app/auth/hooks/useLogin.ts), [useRegister.ts](../frontend/src/app/auth/hooks/useRegister.ts), [useLogout.ts](../frontend/src/app/auth/hooks/useLogout.ts), [useMe.ts](../frontend/src/app/auth/hooks/useMe.ts).
- **Forms & Validation**: [auth.schema.ts](../frontend/src/app/auth/schemas/auth.schema.ts), [LoginForm.tsx](../frontend/src/app/auth/components/LoginForm.tsx), [RegisterForm.tsx](../frontend/src/app/auth/components/RegisterForm.tsx).
- **Route Guard**: [proxy.ts](../frontend/src/proxy.ts) verifies `ticketry_session` on Node.js runtime before page rendering.

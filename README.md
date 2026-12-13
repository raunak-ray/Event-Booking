# Ticketry

Ticketry is a simple event booking system built for the TDD Kata: Event Ticket Booking System. An admin creates and manages events, and a user can book a ticket and receive a QR ticket.

The project includes a REST API, a persistent PostgreSQL database, a Next.js frontend, backend tests, and an AI usage log.

## Features

- Admins can create, edit, and delete events, add seats, and view or cancel bookings.
- Users can search and filter upcoming events, book 1 to 10 tickets, and cancel eligible bookings.
- Every booking gets a booking code and a downloadable ticket with a QR code.
- Seat booking and cancellation run in database transactions to prevent overselling.
- Authentication uses JWT cookies with `user` and `admin` roles.

## Demo

These accounts are created by the seed command.

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@ticketry.io` | `AdminPass123!` |
| User | `user@ticketry.io` | `UserPass123!` |

### Admin dashboard

Create events, add seats, and manage event bookings.

https://github.com/user-attachments/assets/6d9da284-6230-4d30-b3cd-f20852c41eea

### Customer booking flow

Browse events, book tickets, and open the QR ticket.

https://github.com/user-attachments/assets/20029617-7431-4b45-b2d1-b7eec83fe638

### Login and signup

<img width="1920" height="1080" alt="Ticketry login screen" src="https://github.com/user-attachments/assets/1e501abf-83d7-4d2e-8d6f-17451991ae86" />

<img width="1920" height="1080" alt="Ticketry signup screen" src="https://github.com/user-attachments/assets/3ac4c8bf-aa90-446c-bbeb-52c20fb15777" />

## Tech stack

- **Backend**: Express, TypeScript, PostgreSQL, Drizzle ORM, Zod, JWT, Cloudinary (production image storage)
- **Frontend**: Next.js 16, React 19, TypeScript, TanStack Query, Tailwind CSS, shadcn/ui
- **Tests**: Vitest and Supertest
- **Database**: PostgreSQL 16 in Docker

## Project layout

- `backend/` - Express API, database schema, migrations, seed scripts, and tests
- `frontend/` - Next.js app
- `docs/` - module and flow documentation
- `AI_USAGE.md` - AI usage log

## How to run

### Requirements

- [Node.js](https://nodejs.org/) 20.9 or newer, which includes npm
- [Docker](https://www.docker.com/) with Docker Compose
- Git

The commands below use npm, which comes with Node.js. You do not need Bun or npx for the setup. If you prefer Bun, you can replace `npm install` with `bun install` and `npm run <script>` with `bun run <script>`.

### 1. Clone the repository

```bash
git clone https://github.com/raunak-ray/Event-Booking/
cd Event-Booking
```

### 2. Start the backend

```bash
cd backend
cp .env.example .env
npm install
docker compose up -d
npm run db:migrate
npm run seed:users
npm run seed:events
npm run dev
```

The API runs at `http://localhost:5000`. The health check is `http://localhost:5000/health`.

The event seed downloads cover images, so it needs internet access. In production, both the upload middleware and the seed script upload event images to Cloudinary instead of relying on the ephemeral local filesystem.

### 3. Start the frontend

Open a second terminal from the repository root.

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

Set `JWT_SECRET` in `frontend/.env.local` to the same value as `backend/.env`. The two values must match.

Open `http://localhost:3000`.

### Image storage in production

Development keeps uploaded and seed cover images under `backend/uploads/events/`. Production uses Cloudinary because Render's filesystem is ephemeral.

Set these variables on the backend service:

| Variable | Purpose |
| --- | --- |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |

Cloudinary assets are stored in the `EventBooking` folder, and the returned `https://res.cloudinary.com/...` URL is saved in PostgreSQL. To migrate existing seed events, run `NODE_ENV=production npm run seed:events` against the production database. See [image uploads and Cloudinary](docs/cloudinary.md) for the full flow.

## Tests

The backend uses Vitest and Supertest. The tests cover authentication, event administration, booking, cancellation, and validation middleware.

Tests use the separate `ticketry_test` database, and migrations run automatically before the suite. The PostgreSQL container must be running first.

```bash
cd backend
npm run test
```

For watch mode:

```bash
npm run test:watch
```

Frontend checks:

```bash
cd frontend
npm run lint
npm run build
```

## API overview

The API runs at `http://localhost:5000`. Admin routes require an authenticated admin session.

| Area | Endpoints |
| --- | --- |
| Health | `GET /health` |
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me` |
| Events | `GET /api/events`, `GET /api/events/:eventCode`, `POST /api/events`, `PUT /api/events/:id`, `DELETE /api/events/:id`, `POST /api/events/:id/add-seats` |
| Admin events | `GET /api/events/admin`, `GET /api/events/admin/stats` |
| Bookings | `POST /api/bookings`, `GET /api/bookings/me`, `GET /api/bookings/:id`, `POST /api/bookings/:id/cancel` |
| Admin bookings | `GET /api/bookings/admin` |

## Documentation

- [Authentication and route protection](docs/auth.md)
- [Events and admin dashboard](docs/events.md)
- [Image uploads and Cloudinary](docs/cloudinary.md)
- [Customer flow](docs/customer-flow.md)
- [Admin flow](docs/admin-flow.md)
- [Customer bookings](docs/bookings-customer.md)
- [Admin bookings](docs/bookings-admin.md)

## AI usage

The AI tools used during development and the tasks they helped with are recorded in [AI_USAGE.md](AI_USAGE.md).

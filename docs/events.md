# Events Module & Admin Dashboard

This document summarizes the Phase 2 events module across the Express backend, PostgreSQL schema, image upload pipeline, seed script, and Next.js Admin dashboard UI.

## Overview

- **Backend (`backend/`)**: Class-based modular monolith (`EventsController`, `EventsService`, `EventsRepository`) backed by PostgreSQL + Drizzle ORM (`events` table with `serial` primary key, unique `event_code`, and prices stored in integer `price_paise` exposed as INR decimal `ticketPrice`), `multer` image uploads stored under `uploads/events/` in development or in Cloudinary in production, Zod validation, and role-based access (`authMiddleware.authenticate` + `authMiddleware.requireRole("admin")`).
- **Frontend (`frontend/`)**: Next.js 16 App Router with `shadcn/ui` inset sidebar layout (`AppSidebar` + `AdminHeader`), `bg-panel` light/dark theme variables, reusable TanStack Table v9 `DataTable`, Card/Table toggle on `/admin/events`, `DateTimePicker` + `CategoryCombobox` on `/admin/events/new`, opaque URL-safe `eventCode` routing (`/admin/events/[eventId]`), `next.config.ts` rewrites for `/api/*` and `/uploads/*`, and session-aware `Logout` wiring in `Navbar` and `AppSidebar`.

## Event Creation & Upload Flow

```mermaid
sequenceDiagram
  actor Admin
  participant Form as CreateEventForm (/admin/events/new)
  participant Proxy as Next.js Rewrite (/api/*)
  participant Auth as authMiddleware (admin)
  participant Upload as uploadEventImage (multer)
  participant Valid as validate(createEventSchema)
  participant Ctl as EventsController + Service
  participant Repo as EventsRepository + PostgreSQL

  Admin->>Form: Fill details, pick Category + DateTime, attach image
  Form->>Form: Validate with RHF + Zod (and 10MB/MIME check)
  Form->>Proxy: POST /api/events (multipart/form-data or JSON)
  Proxy->>Auth: Forward request to Express (:5000)
  Auth->>Upload: Verify admin JWT cookie
  Upload->>Upload: Save locally (dev) or upload to Cloudinary (production)
  Upload->>Valid: Set req.body.imageUrl & validate fields
  Valid->>Ctl: Forward validated CreateEventInput
  Ctl->>Repo: Check duplicate eventCode & convert ticketPrice to pricePaise
  Repo->>Repo: Insert row (catch Pg 23505 -> 409 ConflictError)
  Repo-->>Ctl: Created EventRow
  Ctl-->>Proxy: 201 Created JSON (or unlink uploaded file on failure)
  Proxy-->>Form: Response JSON
  Form->>Form: reset(), clearImage(), toast.success, redirect -> /admin/events
```

## Admin Dashboard Navigation & Opaque Routing

```mermaid
flowchart TD
  AdminRoot["/admin (Overview)"] -->|Overview stats| StatsAPI["GET /api/events/admin/stats"]
  AdminRoot -->|Manage all| EventsPage["/admin/events"]
  Sidebar["AppSidebar (Overview, Events, + Add Event, Logout)"] --> AdminRoot
  Sidebar --> EventsPage
  Sidebar --> NewEvent["/admin/events/new"]

  EventsPage -->|Default view| CardView["AdminEventCards (Cards, 6/page)"]
  EventsPage -->|Toggle Table| TableView["AdminEventsTable (DataTable, 10/page)"]
  CardView -->|Search + Category Select| AdminListAPI["GET /api/events/admin"]
  TableView -->|Search + Category Select| AdminListAPI

  CardView -->|Click card| DetailPage["/admin/events/[eventId]"]
  TableView -->|Click eventCode badge| DetailPage

  DetailPage -->|decodeEventCode rejects raw numeric IDs| NotFound["notFound()"]
  DetailPage -->|Valid encoded eventCode| DetailView["EventBookingsDetailSection (Summary + Bookings Table)"]
```

## Key Endpoints & Files

### Backend (`backend/src/`)
| Endpoint | Guard | Purpose |
| --- | --- | --- |
| `GET /api/events` | Public | Paginated upcoming events (`dateTime > now`), search/category filters, distinct upcoming `categories` |
| `GET /api/events/admin` | `admin` | Paginated upcoming + past events, search/category filters, distinct `categories` across all events |
| `GET /api/events/admin/stats` | `admin` | Overview KPI metrics (`totalEvents`, `totalCategories`, `upcomingEvents`, `nextEventDate`, `totalBookings`, `totalTicketsSold`) |
| `POST /api/events/upload` | `admin` | Uploads a single image (JPEG, PNG, WebP, GIF, AVIF; max 10MB) to `uploads/events/` in development or Cloudinary in production |
| `POST /api/events` | `admin` | Creates event (supports optional `multipart/form-data` `image`), rejects duplicate `eventCode` with `409` |
| `PUT /api/events/:id` | `admin` | Updates event fields and adjusts `totalSeats` delta cleanly |
| `DELETE /api/events/:id` | `admin` | Deletes an event by ID |
| `POST /api/events/:id/add-seats` | `admin` | Atomically increments `seatsAvailable` and `totalSeats` |

- **Schema & Seed**: [events.schema.ts](../backend/src/db/schema/events.schema.ts), [seed-events.ts](../backend/scripts/seed-events.ts) (seeds 20 events and downloads cover image buffers into `uploads/events/` in development or uploads them to Cloudinary in production).
- **Upload Middleware & Tests**: [upload.middleware.ts](../backend/src/middleware/upload.middleware.ts), [events-admin.test.ts](../backend/tests/events-admin.test.ts).
- **Image storage details**: [cloudinary.md](cloudinary.md).

### Frontend (`frontend/src/`)
- **API & React Query Hooks**: [events.api.ts](../frontend/src/api/events.api.ts), [useAdminStats.ts](../frontend/src/app/(protected)/admin/hooks/useAdminStats.ts), [useAdminEvents.ts](../frontend/src/app/(protected)/admin/hooks/useAdminEvents.ts), [useCreateEvent.ts](../frontend/src/app/(protected)/admin/hooks/useCreateEvent.ts).
- **Layout, Theme & Reusable Table**: [globals.css](../frontend/src/app/globals.css) (`--bg-panel` / `bg-panel`), [admin/layout.tsx](../frontend/src/app/(protected)/admin/layout.tsx), [AppSidebar.tsx](../frontend/src/app/(protected)/admin/components/AppSidebar.tsx), [AdminHeader.tsx](../frontend/src/app/(protected)/admin/components/AdminHeader.tsx), [Navbar.tsx](../frontend/src/components/Navbar.tsx), [data-table.tsx](../frontend/src/components/ui/data-table.tsx).
- **Overview Components**: [OverviewKpiCards.tsx](../frontend/src/app/(protected)/admin/components/overview/OverviewKpiCards.tsx), [KpiCards.tsx](../frontend/src/app/(protected)/admin/components/overview/KpiCards.tsx), [RecentBookingsSection.tsx](../frontend/src/app/(protected)/admin/components/overview/RecentBookingsSection.tsx).
- **Events & Detail Components**: [AdminEventsView.tsx](../frontend/src/app/(protected)/admin/components/events/AdminEventsView.tsx), [AdminEventCards.tsx](../frontend/src/app/(protected)/admin/components/events/AdminEventCards.tsx), [EventCard.tsx](../frontend/src/app/(protected)/admin/components/events/EventCard.tsx), [AdminEventsTable.tsx](../frontend/src/app/(protected)/admin/components/events/AdminEventsTable.tsx), [CreateEventForm.tsx](../frontend/src/app/(protected)/admin/components/events/CreateEventForm.tsx), [CategoryCombobox.tsx](../frontend/src/app/(protected)/admin/components/events/CategoryCombobox.tsx), [DateTimePicker.tsx](../frontend/src/app/(protected)/admin/components/events/DateTimePicker.tsx), [event-id.ts](../frontend/src/lib/event-id.ts), [EventBookingsDetailSection.tsx](../frontend/src/app/(protected)/admin/components/bookings/EventBookingsDetailSection.tsx).

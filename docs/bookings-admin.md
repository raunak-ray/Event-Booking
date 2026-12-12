# Admin Bookings

This document summarizes the admin booking views: monitoring recent bookings, inspecting bookings per event, and cancelling customer bookings.

## Overview

- **Backend (`backend/`)**: Class-based modular monolith (`BookingsController`, `BookingsService`, `BookingsRepository`) backed by PostgreSQL + Drizzle ORM. Admin listing supports pagination, search, status, event, and event-code filters. Admins can read any booking and cancel future confirmed bookings through the same atomic repository used by customers. All admin routes use `authMiddleware.authenticate` + `authMiddleware.requireRole("admin")` (except shared owner/admin detail routes).
- **Frontend (`frontend/`)**: Next.js App Router admin dashboard with an Overview page (KPI cards + recent bookings table) and per-event booking management on `/admin/events/[eventId]`. Reusable TanStack Table `DataTable` provides search, status filtering, and manual pagination. Booking codes open an `AdminBookingDetailDialog` with customer, event, and price details.

## Admin Booking Visibility Flow

```mermaid
flowchart TD
  Overview["/admin (Overview)"] --> KPIs["KPI Cards (events, bookings, tickets, upcoming)"]
  Overview --> Recent["RecentBookingsTable (6/page)"]

  Recent -->|Search / status filter| AdminAPI["GET /api/bookings/admin"]
  Recent -->|Click booking ID| Dialog["AdminBookingDetailDialog"]
  Recent -->|Click event name| Detail["/admin/events/[eventId]"]

  Events["/admin/events (Cards or Table)"] -->|Click event| Detail
  Detail --> Summary["EventSummaryCard (tickets sold, seats left, revenue)"]
  Detail --> Bookings["EventBookingsTable (10/page, scoped by eventCode)"]

  Bookings -->|Search / status filter| AdminAPI
  Bookings -->|Click booking ID| Dialog
  Dialog -->|Cancel Booking| CancelAPI["POST /api/bookings/:id/cancel"]
  CancelAPI --> Refresh["Refresh booking tables, event stats & seats"]
```

## Admin Cancellation Flow

```mermaid
sequenceDiagram
  actor Admin
  participant Dialog as AdminBookingDetailDialog
  participant Proxy as Next.js Rewrite (/api/*)
  participant Auth as authMiddleware (admin)
  participant Svc as BookingsService
  participant Repo as BookingsRepository + PostgreSQL

  Admin->>Dialog: Cancel Booking, then Confirm Cancel
  Dialog->>Proxy: POST /api/bookings/:id/cancel
  Proxy->>Auth: Forward with admin ticketry_session cookie
  Auth->>Svc: cancelBooking(id, { id, role: "admin" })
  Svc->>Repo: cancelBookingAtomically()
  Repo->>Repo: Lock booking and event, verify confirmed and event in future
  Repo->>Repo: Set status cancelled and cancelledAt, add seats back
  Repo-->>Svc: Updated booking + event + user
  Svc-->>Dialog: 200 PublicBooking
  Dialog->>Dialog: Toast success, close dialog, refresh tables
```

## What Admins Can Interact With

| Surface | Interaction |
| --- | --- |
| Overview KPI cards | See total events and categories, total confirmed bookings, total tickets sold, upcoming events, and the next event date. |
| Recent bookings table | Search booking ID, customer name/email, event name, or event code; filter by status; page through 6 rows at a time. Click a booking ID to open details or an event name to open that event's booking page. |
| Event summary card | See event details, tickets sold / total seats, seats left, and an estimated revenue calculated as sold seats × ticket price. |
| Event bookings table | View all bookings for one event (10 per page), search attendee/email/booking ID, filter by status, and open any booking's detail dialog. |
| Booking detail dialog | Review booking code, status, event, event date, venue, attendee name/email, quantity, unit price, and total paid. |
| Cancel action | Cancel any confirmed booking whose event has not started. A confirmation dialog warns that the seats will be returned to the event. |
| Event actions | From the event detail page, admins can add seats, edit the event, or delete it. Events that already have bookings cannot be deleted. |

## Rules & Permissions

- `/api/bookings/admin` is admin-only; admins see bookings across all customers.
- Booking detail and cancellation allow the booking owner or an admin. The admin UI reuses the same cancel endpoint with admin privileges.
- A booking can be cancelled only while it is `confirmed` and its event is still in the future.
- Seat reservation and cancellation are transactional: concurrent booking attempts for the last seat produce one confirmed booking and one `409 Conflict`.
- Cancelling restores the booking quantity to `events.seatsAvailable`; the booking remains visible with the `cancelled` status.
- `GET /api/events/admin/stats` counts only `confirmed` bookings in `totalBookings`, while `totalTicketsSold` is derived from event seat usage.

## Key Endpoints & Files

### Backend (`backend/src/`)
| Endpoint | Guard | Purpose |
| --- | --- | --- |
| `GET /api/bookings/admin` | `admin` | Paginated bookings across all customers with `search`, `status`, `eventId`, and `eventCode` filters |
| `GET /api/bookings/:id` | Owner or admin | Returns one booking with event and customer details |
| `POST /api/bookings/:id/cancel` | Owner or admin | Cancels a future confirmed booking and restores seats |
| `GET /api/events/admin/stats` | `admin` | Overview metrics used by the KPI cards |
| `GET /api/events/admin` | `admin` | Paginated events used by the admin events list |

- **Bookings Module**: [bookings.routes.ts](../backend/src/modules/bookings/bookings.routes.ts), [bookings.controller.ts](../backend/src/modules/bookings/bookings.controller.ts), [bookings.service.ts](../backend/src/modules/bookings/bookings.service.ts), [bookings.repository.ts](../backend/src/modules/bookings/bookings.repository.ts), [bookings.validation.ts](../backend/src/modules/bookings/bookings.validation.ts).
- **Events Stats & Delete Guard**: [events.repository.ts](../backend/src/modules/events/events.repository.ts), [events.controller.ts](../backend/src/modules/events/events.controller.ts).

### Frontend (`frontend/src/`)
- **API & Hooks**: [bookings.api.ts](../frontend/src/api/bookings.api.ts), [useAdminBookings.ts](../frontend/src/app/(protected)/admin/hooks/useAdminBookings.ts), [useAdminBookingById.ts](../frontend/src/app/(protected)/admin/hooks/useAdminBookingById.ts), [useAdminStats.ts](../frontend/src/app/(protected)/admin/hooks/useAdminStats.ts).
- **Overview**: [page.tsx](../frontend/src/app/(protected)/admin/page.tsx), [OverviewKpiCards.tsx](../frontend/src/app/(protected)/admin/components/overview/OverviewKpiCards.tsx), [RecentBookingsSection.tsx](../frontend/src/app/(protected)/admin/components/overview/RecentBookingsSection.tsx), [RecentBookingsTable.tsx](../frontend/src/app/(protected)/admin/components/overview/RecentBookingsTable.tsx).
- **Event Bookings**: [EventBookingsDetailSection.tsx](../frontend/src/app/(protected)/admin/components/bookings/EventBookingsDetailSection.tsx), [EventSummaryCard.tsx](../frontend/src/app/(protected)/admin/components/bookings/EventSummaryCard.tsx), [EventBookingsTable.tsx](../frontend/src/app/(protected)/admin/components/bookings/EventBookingsTable.tsx), [AdminBookingDetailDialog.tsx](../frontend/src/app/(protected)/admin/components/bookings/AdminBookingDetailDialog.tsx).
- **Formatting**: [booking-format.ts](../frontend/src/lib/booking-format.ts), [event-id.ts](../frontend/src/lib/event-id.ts).

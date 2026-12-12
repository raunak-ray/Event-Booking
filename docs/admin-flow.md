# Admin Flow

This document walks through the admin journey: signing in, monitoring the dashboard, managing events, and handling bookings.

## Overview

- **Admin-only access**: `/admin/*` pages require an authenticated account with the `admin` role. The Next.js proxy redirects guests to `/auth?redirect=/admin` and sends normal customers back to `/`. Express routes repeat the role check with `authMiddleware.requireRole("admin")`.
- **Dashboard shell**: Every admin page uses the inset sidebar (`AppSidebar`) with Overview, Events, Add Event, and Logout, plus the admin header and theme toggle.
- **Opaque URLs**: Event pages use an encoded `eventCode` in the URL (`/admin/events/[eventId]`). Raw numeric IDs are rejected with `notFound()`.

## Admin Journey

```mermaid
flowchart TD
  Auth["/auth (Login)"] -->|role = admin| Admin["/admin (Overview)"]
  Admin --> KPIs["KPI cards + Recent bookings"]
  KPIs -->|Click booking ID| Dialog["Booking detail dialog"]
  KPIs -->|Click event name| Detail["/admin/events/[eventId]"]

  Admin --> Events["/admin/events (Cards or Table)"]
  Events -->|Click event| Detail
  Events --> New["/admin/events/new"]
  Detail -->|Edit Event| Edit["/admin/events/[eventId]/edit"]
  Detail -->|Add Seats| Seats["Add Seats dialog"]
  Detail -->|Delete| Delete["Delete event confirmation"]
  Detail --> Bookings["Event bookings table"]
  Bookings -->|Click booking ID| Dialog
  Dialog -->|Cancel Booking| Cancel["POST /api/bookings/:id/cancel"]
  Cancel --> Refresh["Refresh bookings, stats, and seat counts"]
```

## Step-by-Step

1. **Sign in** — Log in at `/auth`. Admins land on `/admin`; customers are redirected to `/`, and signed-out visitors are sent back to the login page with a redirect target.
2. **Review the overview** — `/admin` shows four KPI cards (total events, total confirmed bookings, total tickets sold, upcoming events) and the latest bookings across all events (6 per page). Search by booking ID, customer, or event, filter by status, and click any booking ID to inspect it.
3. **Manage events** — `/admin/events` defaults to a card view (9 per page) and can switch to a table view (10 per page). Both support search by name/code/venue and a category filter. Each event shows its date, venue, price, seats, and status (Upcoming, Sold Out, or Completed).
4. **Create an event** — Use the sidebar **Add Event** or `/admin/events/new` to enter the event code, name, description, venue, category, date/time, ticket price, seats, and optional image. New events immediately appear in the admin list.
5. **Open an event** — Clicking a card or an event code opens `/admin/events/[eventId]`, which shows the event summary card (tickets sold, seats left, estimated revenue) and every booking for that event. From here admins can add seats, edit the event, or delete it.
6. **Handle bookings** — The per-event bookings table shows 10 rows per page with search and status filters. Clicking a booking code opens a detail dialog with the customer, event, date, venue, quantity, and price breakdown. Confirmed bookings for future events can be cancelled from the dialog.
7. **Cancel a booking** — Confirming cancellation marks the booking `cancelled`, stores `cancelledAt`, returns its seats to the event, and refreshes the booking tables, event summary, and dashboard data.
8. **Log out** — Use the sidebar footer Logout to clear the session and return to `/auth`.

## What Admins Can Interact With

| Area | Actions |
| --- | --- |
| Sidebar | Jump to Overview or Events, start a new event, or log out. |
| Overview | Read KPI cards, search/filter recent bookings, open a booking dialog, or open an event's booking page. |
| Events list | Toggle cards/table, search, filter by category, paginate, open an event, add seats, edit, or delete. |
| Event detail | Review capacity and revenue, add seats, edit the event, delete it, or inspect its bookings. |
| Bookings table | Search attendee/email/booking ID, filter by status, paginate, and open booking details. |
| Booking dialog | Review the full booking breakdown and cancel a confirmed future booking. |
| Event form | Create a new event or update an existing event's details, price, capacity, and image. |

## Admin Rules

- Events with existing bookings cannot be deleted; the API returns a conflict and the UI shows the error.
- Adding seats increases both `totalSeats` and `seatsAvailable`; editing capacity adjusts the available-seat delta.
- A booking can be cancelled only while confirmed and before the event starts. Cancelled bookings stay in the database for history.
- The overview `totalBookings` counts confirmed bookings only, while `totalTicketsSold` is derived from event seat usage.
- Search on the admin bookings endpoint matches booking code, attendee name, customer name/email, event name, and event code.

## Key Routes & Files

### Routes (`frontend/src/app/(protected)/admin/`)
| Route | Access | Purpose |
| --- | --- | --- |
| `/admin` | `admin` | KPI overview and recent bookings |
| `/admin/events` | `admin` | All events in card or table view |
| `/admin/events/new` | `admin` | Create a new event |
| `/admin/events/[eventId]` | `admin` | Event summary and its bookings |
| `/admin/events/[eventId]/edit` | `admin` | Edit an existing event |

### Key Files
- **Layout & Navigation**: [layout.tsx](../frontend/src/app/(protected)/admin/layout.tsx), [AppSidebar.tsx](../frontend/src/app/(protected)/admin/components/AppSidebar.tsx), [AdminHeader.tsx](../frontend/src/app/(protected)/admin/components/AdminHeader.tsx), [proxy.ts](../frontend/src/proxy.ts).
- **Overview**: [page.tsx](../frontend/src/app/(protected)/admin/page.tsx), [OverviewKpiCards.tsx](../frontend/src/app/(protected)/admin/components/overview/OverviewKpiCards.tsx), [RecentBookingsTable.tsx](../frontend/src/app/(protected)/admin/components/overview/RecentBookingsTable.tsx).
- **Events**: [AdminEventsView.tsx](../frontend/src/app/(protected)/admin/components/events/AdminEventsView.tsx), [AdminEventCards.tsx](../frontend/src/app/(protected)/admin/components/events/AdminEventCards.tsx), [AdminEventsTable.tsx](../frontend/src/app/(protected)/admin/components/events/AdminEventsTable.tsx), [CreateEventForm.tsx](../frontend/src/app/(protected)/admin/components/events/CreateEventForm.tsx), [EditEventSection.tsx](../frontend/src/app/(protected)/admin/components/events/EditEventSection.tsx), [AddSeatsDialog.tsx](../frontend/src/app/(protected)/admin/components/events/AddSeatsDialog.tsx), [DeleteEventDialog.tsx](../frontend/src/app/(protected)/admin/components/events/DeleteEventDialog.tsx).
- **Bookings**: [EventBookingsDetailSection.tsx](../frontend/src/app/(protected)/admin/components/bookings/EventBookingsDetailSection.tsx), [EventBookingsTable.tsx](../frontend/src/app/(protected)/admin/components/bookings/EventBookingsTable.tsx), [AdminBookingDetailDialog.tsx](../frontend/src/app/(protected)/admin/components/bookings/AdminBookingDetailDialog.tsx).

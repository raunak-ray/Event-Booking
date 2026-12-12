# Customer Flow

This document walks through the end-to-end customer journey: discovering events, booking tickets, managing passes, and cancelling bookings.

## Overview

- **Public browsing**: Anyone can open `/` and view upcoming events, search by name/code/venue, filter by category, and scroll through results without signing in.
- **Protected actions**: Booking tickets, viewing `/my-bookings`, and cancelling require a signed-in account. Route protection is handled by `frontend/src/proxy.ts`.
- **Customer role**: Signed-in accounts see My Bookings in the navbar. Admins additionally get an Admin link and manage events and bookings from `/admin`.

## Customer Journey

```mermaid
flowchart TD
  Home["/ (Upcoming events)"] -->|Search or category filter| Browse["Event cards + infinite scroll"]
  Browse -->|Book tickets| Detail["/events/[encoded eventCode]"]
  Browse -->|Sign in| Auth["/auth"]
  Detail -->|Not signed in| Auth
  Auth -->|role = user| Home
  Detail -->|Choose quantity + attendee| Booking["POST /api/bookings"]
  Booking -->|201 Created| Mine["/my-bookings (Upcoming tab)"]
  Mine -->|Show QR| Pass["Digital ticket + QR + PNG download"]
  Mine -->|Cancel confirmed future booking| Cancel["POST /api/bookings/:id/cancel"]
  Cancel --> Cancelled["Cancelled tab"]
  Mine -->|Event date passes| Past["Completed tab"]
  Pass -->|Event link| Detail
```

## Step-by-Step

1. **Browse events** — `/` lists only upcoming events. Customers can type in the search box (debounced) to match event name, code, or venue, pick a category, load more results with infinite scroll, and reset filters when no events match.
2. **Open an event** — Each card shows the category, date/time, venue, price, and seats left (or Sold out). Clicking **Book tickets** opens `/events/[encoded eventCode]`, which shows the event banner, description, date, venue, and pass highlights.
3. **Sign in if needed** — The booking card asks signed-out visitors to sign in. After login or registration, customers are returned to the app as a `user`; admins are routed to `/admin`.
4. **Reserve tickets** — On the event page, the customer sets the ticket quantity (1 to 10, capped by available seats), confirms or edits the attendee name, sees the live total, and submits the booking. The backend creates a confirmed booking with a `TKT-XXXXXXXX` code, reserves the seats, and the UI redirects to My Bookings.
5. **Manage bookings** — `/my-bookings` has three tabs:
   - **Upcoming**: confirmed bookings for future events.
   - **Completed**: confirmed bookings whose event has already happened.
   - **Cancelled**: bookings cancelled by the customer or an admin.
   Bookings load 6 at a time with infinite scroll.
6. **Use the digital pass** — Clicking **Show QR** opens a ticket with a scannable QR code, booking code, event, date/time, venue, ticket count, amount, and attendee. Customers can download the ticket as a PNG and present it at the venue.
7. **Cancel a booking** — Upcoming confirmed bookings have a Cancel action. After confirmation, the booking becomes cancelled, its seats return to the event, and it appears under the Cancelled tab.

## What Customers Can Interact With

| Area | Actions |
| --- | --- |
| Navbar | Open Events, My Bookings, Admin (admins only), sign in/out, and switch light/dark mode. |
| Event catalog | Search, filter by category, load more events, retry failed loads, and reset filters. |
| Event card / detail | View price, seats left, date, venue, and description; open the booking card. |
| Booking card | Adjust quantity, edit attendee name, view total, submit the reservation, or follow the sign-in prompt. |
| My Bookings | Switch tabs, load more bookings, open the event page, show the QR pass, download the ticket, or cancel. |
| Cancel dialog | Keep the ticket or confirm cancellation. |

## Customer Rules

- Only future events appear in the public catalog, and only future events can be booked.
- A booking can contain 1–10 tickets and cannot exceed the event's available seats.
- Each customer sees only their own bookings; admins can see all bookings.
- A booking can be cancelled only while it is confirmed and the event has not started.
- Seat reservation is atomic: two customers trying to book the last seat at the same time cannot both succeed. One receives the booking and the other gets a `409 Conflict`.
- Cancelling releases the seats back to the event but does not delete the booking record.

## Key Routes & Files

### Routes (`frontend/src/app/`)
| Route | Access | Purpose |
| --- | --- | --- |
| `/` | Public | Upcoming events catalog with search, category filter, and infinite scroll |
| `/events/[eventId]` | Public | Event details with the reservation sidebar (`eventId` is an encoded event code) |
| `/auth` | Public | Login/Register; signed-in users are redirected by role |
| `/my-bookings` | Signed-in user | Upcoming, completed, and cancelled booking history |

### Key Files
- **Catalog**: [PublicEventsCatalog.tsx](../frontend/src/app/(public)/components/PublicEventsCatalog.tsx), [PublicEventsFilters.tsx](../frontend/src/app/(public)/components/PublicEventsFilters.tsx), [PublicEventCard.tsx](../frontend/src/app/(public)/components/PublicEventCard.tsx).
- **Event Detail & Booking**: [EventDetailsView.tsx](../frontend/src/app/(public)/events/[eventId]/components/EventDetailsView.tsx), [BookingSidebarCard.tsx](../frontend/src/app/(public)/events/[eventId]/components/BookingSidebarCard.tsx).
- **My Bookings & Ticket**: [MyBookingsView.tsx](../frontend/src/app/(public)/my-bookings/components/MyBookingsView.tsx), [BookingTicketCard.tsx](../frontend/src/app/(public)/my-bookings/components/BookingTicketCard.tsx), [TicketQrDialog.tsx](../frontend/src/app/(public)/my-bookings/components/TicketQrDialog.tsx).
- **Navigation & Guard**: [Navbar.tsx](../frontend/src/components/Navbar.tsx), [proxy.ts](../frontend/src/proxy.ts).

# Customer Bookings

This document summarizes the customer-facing booking module: reserving tickets, viewing booking history, using digital QR passes, and cancelling bookings.

## Overview

- **Backend (`backend/`)**: Class-based modular monolith (`BookingsController`, `BookingsService`, `BookingsRepository`) backed by PostgreSQL + Drizzle ORM (`bookings` table with unique `booking_code`, `confirmed`/`cancelled` status, and price snapshots in integer paise). Ticket booking and cancellation run inside database transactions with `FOR UPDATE` row locks, Zod validation, and JWT cookie auth.
- **Frontend (`frontend/`)**: Next.js App Router with a booking sidebar on the public event detail page (`BookingSidebarCard`), a `/my-bookings` page with Upcoming/Completed/Cancelled tabs and infinite scroll, a digital ticket QR dialog (`qrcode.react`) with PNG download (`modern-screenshot`), and TanStack React Query hooks for data fetching and cache refresh.

## Booking Flow

```mermaid
sequenceDiagram
  actor Customer
  participant Page as Event Detail (BookingSidebarCard)
  participant Proxy as Next.js Rewrite (/api/*)
  participant Auth as authMiddleware
  participant Valid as validate(createBookingSchema)
  participant Svc as BookingsService
  participant Repo as BookingsRepository + PostgreSQL

  Customer->>Page: Choose quantity + attendee name
  Page->>Page: Validate with RHF + Zod (1-10 tickets, seats available)
  Page->>Proxy: POST /api/bookings
  Proxy->>Auth: Forward to Express (:5000) with ticketry_session cookie
  Auth->>Valid: Verify signed-in user & validate body
  Valid->>Svc: bookTickets(user, input)
  Svc->>Svc: Generate bookingCode (TKT-XXXXXXXX)
  Svc->>Repo: createBookingAtomically()
  Repo->>Repo: Lock event row and reject past event, sold out, or low seats
  Repo->>Repo: Decrement seatsAvailable and insert confirmed booking with price snapshot
  Repo-->>Svc: Booking + event + user
  Svc-->>Proxy: 201 PublicBooking
  Proxy-->>Page: Response JSON
  Page->>Page: Toast success and redirect -> /my-bookings
```

## What Customers Can Interact With

| Surface | Interaction |
| --- | --- |
| Event detail booking card | Increment/decrement ticket quantity (max `min(10, seatsAvailable)`), edit attendee name (prefilled from account), see the live total, and confirm the booking. Signed-out users get a sign-in prompt, while past or sold-out events show a disabled state. |
| My Bookings page | Switch between Upcoming, Completed, and Cancelled tabs. Bookings load 6 at a time with infinite scroll and show event, venue, date, booking code, quantity, and total. |
| Booking ticket card | Open the event from the card or start a cancellation for a confirmed booking whose event has not started. |
| Digital ticket dialog | View a scannable QR pass, read the ticket details, download the ticket as a PNG (`ticket_<bookingCode>.png`), or cancel the booking. |
| Cancel dialog | Confirm cancellation; the booking moves to the Cancelled tab and its seats are returned to the event. |

## Booking Rules

- A customer can book between 1 and 10 tickets per transaction, limited by the seats still available.
- Bookings are only allowed for events whose date is in the future.
- The booking stores the ticket price at the time of booking, so later event price changes do not alter past bookings.
- Only the booking owner or an admin can view or cancel a booking.
- Seat reservation is atomic: if two customers try to book the last available seat at the same time, only one booking is created and the other request receives `409 Conflict`.
- Cancellation is allowed only for a `confirmed` booking whose event has not started. Cancelling sets `cancelledAt` and restores the booked quantity to `seatsAvailable`.

## Key Endpoints & Files

### Backend (`backend/src/`)
| Endpoint | Guard | Purpose |
| --- | --- | --- |
| `POST /api/bookings` | Signed-in user | Books tickets, decrements seats atomically, returns the confirmed booking |
| `GET /api/bookings/me` | Signed-in user | Paginated own bookings with `status` and `timeframe` filters |
| `GET /api/bookings/:id` | Owner or admin | Returns one booking with event and customer details |
| `POST /api/bookings/:id/cancel` | Owner or admin | Cancels a future confirmed booking and restores seats |

- **Module**: [bookings.routes.ts](../backend/src/modules/bookings/bookings.routes.ts), [bookings.controller.ts](../backend/src/modules/bookings/bookings.controller.ts), [bookings.service.ts](../backend/src/modules/bookings/bookings.service.ts), [bookings.repository.ts](../backend/src/modules/bookings/bookings.repository.ts), [bookings.validation.ts](../backend/src/modules/bookings/bookings.validation.ts).
- **Schema & Migration**: [bookings.schema.ts](../backend/src/db/schema/bookings.schema.ts), [0002_create-bookings-table.sql](../backend/src/db/migrations/0002_create-bookings-table.sql).
- **Tests**: [bookings.test.ts](../backend/tests/bookings.test.ts) covers booking, cancellation, auth, and concurrent last-seat booking.

### Frontend (`frontend/src/`)
- **API & Formatting**: [bookings.api.ts](../frontend/src/api/bookings.api.ts), [booking-format.ts](../frontend/src/lib/booking-format.ts).
- **Booking Form**: [BookingSidebarCard.tsx](../frontend/src/app/(public)/events/[eventId]/components/BookingSidebarCard.tsx), [booking.schema.ts](../frontend/src/app/(public)/events/[eventId]/schemas/booking.schema.ts), [useCreateBooking.ts](../frontend/src/app/(public)/events/[eventId]/hooks/useCreateBooking.ts).
- **My Bookings**: [page.tsx](../frontend/src/app/(public)/my-bookings/page.tsx), [MyBookingsView.tsx](../frontend/src/app/(public)/my-bookings/components/MyBookingsView.tsx), [BookingTicketCard.tsx](../frontend/src/app/(public)/my-bookings/components/BookingTicketCard.tsx), [useMyBookings.ts](../frontend/src/app/(public)/my-bookings/hooks/useMyBookings.ts).
- **Digital Pass & Cancellation**: [TicketQrDialog.tsx](../frontend/src/app/(public)/my-bookings/components/TicketQrDialog.tsx), [DigitalTicketCard.tsx](../frontend/src/app/(public)/my-bookings/components/DigitalTicketCard.tsx), [CancelBookingDialog.tsx](../frontend/src/app/(public)/my-bookings/components/CancelBookingDialog.tsx), [useCancelBooking.ts](../frontend/src/app/(public)/my-bookings/hooks/useCancelBooking.ts).

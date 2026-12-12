import type { BookingItem } from "@/api/bookings.api";

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const dateFormatter = new Intl.DateTimeFormat("en-IN", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

const shortDateFormatter = new Intl.DateTimeFormat("en-IN", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

const timeFormatter = new Intl.DateTimeFormat("en-IN", {
  hour: "numeric",
  minute: "2-digit",
});

export function formatBookingAmount(amount: number): string {
  return amount === 0 ? "Free" : currencyFormatter.format(amount);
}

export function formatBookingDateTime(isoDate: string): {
  numericDate: string;
  shortDate: string;
  time: string;
} {
  const date = new Date(isoDate);
  return {
    numericDate: dateFormatter.format(date),
    shortDate: shortDateFormatter.format(date),
    time: timeFormatter.format(date),
  };
}

export function buildTicketQrValue(booking: BookingItem): string {
  return JSON.stringify({
    issuer: "Ticketry",
    bookingCode: booking.bookingCode,
    eventCode: booking.event.eventCode,
    attendeeName: booking.attendeeName,
    quantity: booking.quantity,
    status: booking.status,
  });
}

export function isCancellableBooking(booking: BookingItem): boolean {
  return (
    booking.status === "confirmed" &&
    new Date(booking.event.dateTime).getTime() > Date.now()
  );
}

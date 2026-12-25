import {
  Calendar,
  CreditCard,
  MapPin,
  ShieldCheck,
  Ticket,
  User,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import type { Ref } from "react";
import type { BookingItem } from "@/api/bookings.api";
import { Badge } from "@/components/ui/badge";
import {
  buildTicketQrValue,
  formatBookingAmount,
  formatBookingDateTime,
  isConfirmedBooking,
} from "@/lib/booking-format";
import { cn } from "@/lib/utils";
import { TicketCutout } from "../../components/TicketCutout";

export function DigitalTicketCard({
  booking,
  ref,
  cutoutClassName = "fill-panel dark:fill-background",
  className,
}: {
  booking: BookingItem;
  ref?: Ref<HTMLElement>;
  cutoutClassName?: string;
  className?: string;
}) {
  const qrValue = buildTicketQrValue(booking);
  if (!isConfirmedBooking(booking) || !qrValue) {
    return null;
  }

  const { shortDate, time } = formatBookingDateTime(booking.event.dateTime);

  return (
    <article
      ref={ref}
      aria-label={`Digital Event Ticket ${booking.bookingCode}`}
      className={cn(
        "w-full min-w-0 overflow-visible rounded-xl bg-card text-card-foreground shadow-sm",
        className,
      )}
    >
      {/* Ticketry Brand Strip & Event Header */}
      <div className="flex min-w-0 flex-col gap-3 px-4 pt-5 pb-2 sm:px-6">
        <div className="flex items-center justify-between gap-2 border-b border-border pb-3">
          <div className="flex items-center gap-2 font-semibold">
            <span className="inline-flex size-6 items-center justify-center rounded bg-primary text-primary-foreground">
              <Ticket className="size-3.5" />
            </span>
            <span className="text-sm tracking-tight">Ticketry</span>
          </div>
          <Badge variant="secondary" className="shrink-0 capitalize">
            {booking.event.category}
          </Badge>
        </div>

        <div className="flex min-w-0 items-start justify-between gap-3 pt-1">
          <div className="min-w-0 flex-1">
            <span className="block font-mono text-xs text-muted-foreground">
              {booking.event.eventCode}
            </span>
            <h3 className="mt-0.5 text-base leading-snug font-semibold text-foreground wrap-break-word sm:text-lg">
              {booking.event.name}
            </h3>
          </div>
          {booking.event.imageUrl && (
            // biome-ignore lint/performance/noImgElement: Event thumbnail loaded from same-origin /uploads proxy for DOM PNG capture
            <img
              src={booking.event.imageUrl}
              alt={booking.event.name}
              className="size-12 shrink-0 rounded-md border border-border object-cover"
            />
          )}
        </div>
      </div>

      {/* Prominent Scannable QR Code */}
      <div className="flex flex-col items-center gap-3 px-4 py-4 sm:px-6 sm:py-5">
        <div className="rounded-lg border border-border bg-white p-2.5 shadow-xs sm:p-3">
          <QRCodeSVG
            value={qrValue}
            size={184}
            level="M"
            bgColor="#FFFFFF"
            fgColor="#09090B"
            className="h-auto w-40 max-w-full sm:w-[184px]"
          />
        </div>

        <span className="inline-flex max-w-full items-center truncate rounded-full bg-primary/10 px-3 py-1 font-mono text-xs font-medium tracking-wide text-primary">
          Booking ID: {booking.bookingCode}
        </span>
      </div>

      {/* Perforated Cutout Divider */}
      <TicketCutout cutoutClassName={cutoutClassName} />

      {/* Ticket Key-Value Details & Trust Footer */}
      <div className="flex min-w-0 flex-col gap-4 p-4 sm:p-6">
        <dl className="flex flex-col gap-2.5 text-sm">
          <div className="flex items-start justify-between gap-3">
            <dt className="inline-flex shrink-0 items-center gap-2 text-muted-foreground">
              <Calendar className="size-4" />
              <span>Date &amp; Time</span>
            </dt>
            <dd className="min-w-0 text-right font-medium text-foreground tabular-nums">
              {shortDate} · {time}
            </dd>
          </div>
          <div className="flex items-start justify-between gap-3">
            <dt className="inline-flex shrink-0 items-center gap-2 text-muted-foreground">
              <MapPin className="size-4" />
              <span>Venue</span>
            </dt>
            <dd className="min-w-0 text-right text-foreground wrap-break-word">
              {booking.event.venue}
            </dd>
          </div>
          <div className="flex items-start justify-between gap-3">
            <dt className="inline-flex shrink-0 items-center gap-2 text-muted-foreground">
              <Ticket className="size-4" />
              <span>Tickets</span>
            </dt>
            <dd className="min-w-0 text-right text-foreground tabular-nums">
              {booking.quantity} × General Pass
            </dd>
          </div>
          <div className="flex items-start justify-between gap-3">
            <dt className="inline-flex shrink-0 items-center gap-2 text-muted-foreground">
              <CreditCard className="size-4" />
              <span>Amount</span>
            </dt>
            <dd className="min-w-0 text-right font-semibold text-foreground tabular-nums">
              {formatBookingAmount(booking.totalPrice)}
            </dd>
          </div>
          <div className="flex items-start justify-between gap-3">
            <dt className="inline-flex shrink-0 items-center gap-2 text-muted-foreground">
              <User className="size-4" />
              <span>Booked By</span>
            </dt>
            <dd className="min-w-0 text-right text-foreground wrap-break-word">
              {booking.attendeeName}
            </dd>
          </div>
        </dl>

        <div className="flex items-center justify-center gap-1.5 border-t border-border pt-3 text-center text-success">
          <ShieldCheck className="size-4 shrink-0" />
          <span className="text-xs font-medium">
            Verified Digital Ticket · Safe for Admission
          </span>
        </div>
      </div>
    </article>
  );
}

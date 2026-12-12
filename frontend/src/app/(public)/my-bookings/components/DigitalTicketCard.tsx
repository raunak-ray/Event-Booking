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
  const { shortDate, time } = formatBookingDateTime(booking.event.dateTime);
  const qrValue = buildTicketQrValue(booking);

  return (
    <article
      ref={ref}
      aria-label={`Digital Event Ticket ${booking.bookingCode}`}
      className={cn(
        "w-full overflow-visible rounded-xl bg-card text-card-foreground shadow-sm",
        className,
      )}
    >
      {/* Ticketry Brand Strip & Event Header */}
      <div className="flex flex-col gap-3 px-6 pt-5 pb-2">
        <div className="flex items-center justify-between gap-2 border-b border-border pb-3">
          <div className="flex items-center gap-2 font-semibold">
            <span className="inline-flex size-6 items-center justify-center rounded bg-primary text-primary-foreground">
              <Ticket className="size-3.5" />
            </span>
            <span className="text-sm tracking-tight">Ticketry</span>
          </div>
          <Badge variant="secondary" className="capitalize">
            {booking.event.category}
          </Badge>
        </div>

        <div className="flex items-center justify-between gap-3 pt-1">
          <div className="min-w-0">
            <span className="font-mono text-xs text-muted-foreground">
              {booking.event.eventCode}
            </span>
            <h3 className="mt-0.5 text-lg leading-snug font-semibold text-foreground">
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
      <div className="flex flex-col items-center gap-3 px-6 py-5">
        <div className="rounded-lg border border-border bg-white p-3 shadow-xs">
          <QRCodeSVG
            value={qrValue}
            size={188}
            level="M"
            bgColor="#FFFFFF"
            fgColor="#09090B"
          />
        </div>

        <span className="inline-flex items-center rounded-full bg-primary/10 px-3.5 py-1 font-mono text-xs font-medium tracking-wide text-primary">
          Booking ID: {booking.bookingCode}
        </span>
      </div>

      {/* Perforated Cutout Divider */}
      <TicketCutout cutoutClassName={cutoutClassName} />

      {/* Ticket Key-Value Details & Trust Footer */}
      <div className="flex flex-col gap-4 p-6">
        <dl className="flex flex-col gap-2.5 text-sm">
          <div className="flex items-start justify-between gap-4">
            <dt className="inline-flex shrink-0 items-center gap-2 text-muted-foreground">
              <Calendar className="size-4" />
              <span>Date &amp; Time</span>
            </dt>
            <dd className="text-right font-medium text-foreground tabular-nums">
              {shortDate} · {time}
            </dd>
          </div>
          <div className="flex items-start justify-between gap-4">
            <dt className="inline-flex shrink-0 items-center gap-2 text-muted-foreground">
              <MapPin className="size-4" />
              <span>Venue</span>
            </dt>
            <dd className="text-right text-foreground">
              {booking.event.venue}
            </dd>
          </div>
          <div className="flex items-start justify-between gap-4">
            <dt className="inline-flex shrink-0 items-center gap-2 text-muted-foreground">
              <Ticket className="size-4" />
              <span>Tickets</span>
            </dt>
            <dd className="text-right text-foreground tabular-nums">
              {booking.quantity} × General Pass
            </dd>
          </div>
          <div className="flex items-start justify-between gap-4">
            <dt className="inline-flex shrink-0 items-center gap-2 text-muted-foreground">
              <CreditCard className="size-4" />
              <span>Amount</span>
            </dt>
            <dd className="text-right font-semibold text-foreground tabular-nums">
              {formatBookingAmount(booking.totalPrice)}
            </dd>
          </div>
          <div className="flex items-start justify-between gap-4">
            <dt className="inline-flex shrink-0 items-center gap-2 text-muted-foreground">
              <User className="size-4" />
              <span>Booked By</span>
            </dt>
            <dd className="text-right text-foreground">
              {booking.attendeeName}
            </dd>
          </div>
        </dl>

        <div className="flex items-center justify-center gap-1.5 border-t border-border pt-3 text-success">
          <ShieldCheck className="size-4 shrink-0" />
          <span className="text-xs font-medium">
            Verified Digital Ticket · Safe for Admission
          </span>
        </div>
      </div>
    </article>
  );
}

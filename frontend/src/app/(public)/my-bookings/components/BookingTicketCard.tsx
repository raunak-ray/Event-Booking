import { Calendar, QrCode } from "lucide-react";
import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";
import type { BookingItem } from "@/api/bookings.api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  buildTicketQrValue,
  formatBookingAmount,
  formatBookingDateTime,
  isCancellableBooking,
} from "@/lib/booking-format";
import { encodeEventCode } from "@/lib/event-id";
import {
  TicketCutout,
  VerticalTicketCutout,
} from "../../components/TicketCutout";

export function BookingTicketCard({
  booking,
  onShowQr,
  onRequestCancel,
}: {
  booking: BookingItem;
  onShowQr: (booking: BookingItem) => void;
  onRequestCancel: (booking: BookingItem) => void;
}) {
  const isCancelled = booking.status === "cancelled";
  const canCancel = isCancellableBooking(booking);
  const { numericDate, time } = formatBookingDateTime(booking.event.dateTime);
  const qrValue = buildTicketQrValue(booking);
  const eventHref = `/events/${encodeEventCode(booking.event.eventCode)}`;

  return (
    <article className="relative flex flex-col overflow-visible rounded-xl bg-card shadow-sm sm:flex-row">
      {/* Left Info Section */}
      <div className="flex min-w-0 flex-1 flex-col justify-between gap-4 p-5 sm:p-6">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-muted-foreground capitalize">
              {booking.event.category} · {booking.quantity} × General Pass
            </span>
            {isCancelled && <Badge variant="destructive">Cancelled</Badge>}
          </div>

          <Link
            href={eventHref}
            className="text-lg leading-snug font-semibold tracking-tight text-foreground wrap-break-word transition-colors hover:text-primary"
          >
            {booking.event.name}
          </Link>

          <p className="text-sm text-muted-foreground wrap-break-word">
            {booking.event.venue}
          </p>

          <div className="mt-0.5 inline-flex items-center gap-1.5 text-xs text-muted-foreground tabular-nums">
            <Calendar className="size-3.5 shrink-0" />
            <span>
              {numericDate} · {time}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-3 pt-1">
          <span
            className={
              isCancelled
                ? "inline-flex max-w-full self-start truncate rounded bg-muted px-2.5 py-1 font-mono text-xs text-muted-foreground"
                : "inline-flex max-w-full self-start truncate rounded bg-primary/10 px-2.5 py-1 font-mono text-xs font-medium text-primary"
            }
          >
            Booking ID: {booking.bookingCode}
          </span>

          <div className="flex items-center justify-between gap-3">
            <span
              className={
                isCancelled
                  ? "text-base font-semibold text-muted-foreground tabular-nums"
                  : "text-lg font-semibold text-foreground tabular-nums"
              }
            >
              {isCancelled
                ? `Refunded ${formatBookingAmount(booking.totalPrice)}`
                : formatBookingAmount(booking.totalPrice)}
            </span>

            {canCancel && (
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() => onRequestCancel(booking)}
                className="h-7 px-2 text-xs font-medium text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
              >
                Cancel
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Right QR Stub (shown for active & past tickets) */}
      {!isCancelled && (
        <>
          <VerticalTicketCutout cutoutClassName="fill-panel dark:fill-background" />
          <TicketCutout
            cutoutClassName="fill-panel dark:fill-background"
            className="sm:hidden"
          />

          <div className="flex shrink-0 flex-row items-center justify-between gap-3 p-4 sm:w-48 sm:flex-col sm:justify-center sm:gap-3 sm:p-5">
            <div className="rounded-lg bg-white p-2 shadow-xs">
              <QRCodeSVG
                value={qrValue}
                size={112}
                level="M"
                bgColor="#FFFFFF"
                fgColor="#09090B"
                className="h-auto w-24 sm:w-28"
              />
            </div>

            <Button
              type="button"
              size="sm"
              className="flex-1 sm:w-full sm:flex-none"
              onClick={() => onShowQr(booking)}
            >
              <QrCode className="size-3.5" />
              <span>Show QR</span>
            </Button>
          </div>
        </>
      )}
    </article>
  );
}

export function BookingTicketCardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-xl bg-card shadow-sm sm:flex-row">
      <div className="flex flex-1 flex-col justify-between gap-4 p-5 sm:p-6">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-3.5 w-36" />
          <Skeleton className="h-6 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-3.5 w-32" />
        </div>
        <div className="flex flex-col gap-3">
          <Skeleton className="h-6 w-44" />
          <div className="flex items-center justify-between">
            <Skeleton className="h-6 w-20" />
            <Skeleton className="h-6 w-14" />
          </div>
        </div>
      </div>
      <div className="flex shrink-0 items-center justify-between gap-4 border-t border-dashed border-border p-5 sm:w-48 sm:flex-col sm:justify-center sm:border-t-0 sm:border-l">
        <Skeleton className="size-28 rounded-lg" />
        <Skeleton className="h-8 flex-1 sm:w-full sm:flex-none" />
      </div>
    </div>
  );
}

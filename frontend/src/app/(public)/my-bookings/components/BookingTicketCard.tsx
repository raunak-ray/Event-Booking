"use client";

import { Calendar, Clock, QrCode, RefreshCw, TicketX } from "lucide-react";
import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";
import { useEffect, useRef } from "react";
import type { BookingItem } from "@/api/bookings.api";
import { BookingStatusBadge } from "@/components/booking-status-badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useHoldCountdown } from "@/hooks/useHoldCountdown";
import {
  buildTicketQrValue,
  formatBookingAmount,
  formatBookingDateTime,
  isActiveHoldStatus,
  isCancellableBooking,
  isConfirmedBooking,
} from "@/lib/booking-format";
import { encodeEventCode } from "@/lib/event-id";
import { cn } from "@/lib/utils";
import {
  TicketCutout,
  VerticalTicketCutout,
} from "../../components/TicketCutout";

export function BookingTicketCard({
  booking,
  onShowQr,
  onRequestCancel,
  onHoldExpired,
}: {
  booking: BookingItem;
  onShowQr: (booking: BookingItem) => void;
  onRequestCancel: (booking: BookingItem) => void;
  onHoldExpired?: (booking: BookingItem) => void;
}) {
  const isConfirmed = isConfirmedBooking(booking);
  const isCancelled = booking.status === "cancelled";
  const isActiveHold = isActiveHoldStatus(booking.status);
  const isPaymentFailed = booking.status === "payment_failed";
  const isConfirmingPayment = booking.status === "payment_success";
  const canCancel = isCancellableBooking(booking);
  const { numericDate, time } = formatBookingDateTime(booking.event.dateTime);
  const eventHref = `/events/${encodeEventCode(booking.event.eventCode)}`;
  const countdown = useHoldCountdown(booking.holdExpiresAt, isActiveHold);
  const isLocallyExpired = isActiveHold && countdown.isExpired;
  const isExpired = booking.status === "expired" || isLocallyExpired;
  const qrValue = buildTicketQrValue(booking);
  const expiryNotifiedRef = useRef(false);

  useEffect(() => {
    if (!isLocallyExpired || expiryNotifiedRef.current) {
      return;
    }

    expiryNotifiedRef.current = true;
    onHoldExpired?.(booking);
  }, [booking, isLocallyExpired, onHoldExpired]);

  return (
    <article className="relative flex flex-col overflow-visible rounded-xl bg-card shadow-sm sm:flex-row">
      {/* Left Info Section */}
      <div className="flex min-w-0 flex-1 flex-col justify-between gap-4 p-5 sm:p-6">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-muted-foreground capitalize">
              {booking.event.category} · {booking.quantity} × General Pass
            </span>
            {!isConfirmed && (
              <BookingStatusBadge
                status={isLocallyExpired ? "expired" : booking.status}
              />
            )}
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
            className={cn(
              "inline-flex max-w-full self-start truncate rounded px-2.5 py-1 font-mono text-xs",
              isConfirmed
                ? "bg-primary/10 font-medium text-primary"
                : "bg-muted text-muted-foreground",
            )}
          >
            {isConfirmed ? "Booking ID" : "Hold reference"}:{" "}
            {booking.bookingCode}
          </span>

          <div className="flex items-center justify-between gap-3">
            <span
              className={cn(
                "font-semibold tabular-nums",
                isConfirmed
                  ? "text-lg text-foreground"
                  : "text-base text-muted-foreground",
              )}
            >
              {formatBookingAmount(booking.totalPrice)}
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

      {/* Right ticket stub: only a confirmed booking can show a QR pass */}
      {!isCancelled && (
        <>
          <VerticalTicketCutout cutoutClassName="fill-panel dark:fill-background" />
          <TicketCutout
            cutoutClassName="fill-panel dark:fill-background"
            className="sm:hidden"
          />

          {isConfirmed && qrValue ? (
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
          ) : (
            <HoldStatusPanel
              isExpired={isExpired}
              isLocallyExpired={isLocallyExpired}
              isConfirmingPayment={isConfirmingPayment}
              isPaymentFailed={isPaymentFailed}
              countdownLabel={countdown.label}
              isCountdownReady={countdown.isReady}
              quantity={booking.quantity}
            />
          )}
        </>
      )}
    </article>
  );
}

function HoldStatusPanel({
  isExpired,
  isLocallyExpired,
  isConfirmingPayment,
  isPaymentFailed,
  countdownLabel,
  isCountdownReady,
  quantity,
}: {
  isExpired: boolean;
  isLocallyExpired: boolean;
  isConfirmingPayment: boolean;
  isPaymentFailed: boolean;
  countdownLabel: string;
  isCountdownReady: boolean;
  quantity: number;
}) {
  if (isExpired) {
    return (
      <div className="flex shrink-0 flex-row items-center justify-between gap-3 border-t border-dashed border-border p-4 sm:w-48 sm:flex-col sm:justify-center sm:border-t-0 sm:border-l sm:p-5">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
          {isLocallyExpired ? (
            <RefreshCw className="size-5 animate-spin" />
          ) : (
            <TicketX className="size-5" />
          )}
        </div>
        <div className="min-w-0 sm:text-center">
          <p className="text-sm font-semibold text-foreground">
            {isLocallyExpired ? "Releasing seats..." : "Hold expired"}
          </p>
          <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
            {isLocallyExpired
              ? "Time is up. No ticket will be issued."
              : `Seats released. No ticket was issued for ${quantity} ticket${quantity > 1 ? "s" : ""}.`}
          </p>
        </div>
      </div>
    );
  }

  if (isConfirmingPayment) {
    return (
      <div className="flex shrink-0 flex-row items-center justify-between gap-3 border-t border-dashed border-border p-4 sm:w-48 sm:flex-col sm:justify-center sm:border-t-0 sm:border-l sm:p-5">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-success/10 text-success">
          <RefreshCw className="size-5 animate-spin" />
        </div>
        <div className="min-w-0 sm:text-center">
          <p className="text-sm font-semibold text-foreground">
            Confirming payment
          </p>
          <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
            Your ticket will appear once payment is verified.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex shrink-0 flex-row items-center justify-between gap-3 border-t border-dashed border-border p-4 sm:w-48 sm:flex-col sm:justify-center sm:border-t-0 sm:border-l sm:p-5">
      <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400">
        <Clock className="size-5" />
      </div>
      <div className="min-w-0 sm:text-center">
        <p className="text-xs font-medium text-muted-foreground">
          {isPaymentFailed ? "Payment failed · Retry in" : "Payment pending"}
        </p>
        <p
          className="font-mono text-2xl font-semibold tracking-tight text-foreground tabular-nums"
          aria-live="polite"
        >
          {isCountdownReady ? countdownLabel : "--:--"}
        </p>
        <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
          {isPaymentFailed
            ? "Seats are still held until the timer ends."
            : "Tickets unlock only after payment is confirmed."}
        </p>
      </div>
    </div>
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

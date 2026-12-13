"use client";

import axios from "axios";
import {
  Calendar,
  CreditCard,
  Loader2,
  MapPin,
  RefreshCw,
  Ticket,
  User,
} from "lucide-react";
import { useState } from "react";
import { sileo } from "sileo";
import type { ApiErrorResponse } from "@/api/auth.api";
import { useCancelBooking } from "@/app/(public)/my-bookings/hooks/useCancelBooking";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import {
  formatBookingAmount,
  formatBookingDateTime,
  isCancellableBooking,
} from "@/lib/booking-format";
import { useAdminBookingById } from "../../hooks/useAdminBookingById";

export function AdminBookingDetailDialog({
  bookingId,
  open,
  onOpenChange,
}: {
  bookingId: number | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false);
  const {
    data: booking,
    isPending,
    isError,
    error,
    refetch,
  } = useAdminBookingById(open ? bookingId : null);
  const cancelMutation = useCancelBooking();

  const canCancel = booking ? isCancellableBooking(booking) : false;

  function handleConfirmCancel() {
    if (!booking) return;

    cancelMutation.mutate(booking.id, {
      onSuccess: (res) => {
        sileo.success({
          title: res.message || "Booking cancelled successfully",
          description: `${booking.bookingCode} was cancelled and ${booking.quantity} seat${booking.quantity > 1 ? "s" : ""} restored.`,
        });
        setConfirmCancelOpen(false);
        onOpenChange(false);
      },
      onError: (err) => {
        if (axios.isAxiosError<ApiErrorResponse>(err)) {
          sileo.error({
            title: err.response?.data?.message || "Failed to cancel booking.",
          });
          return;
        }
        sileo.error({ title: "Failed to cancel booking." });
      },
    });
  }

  return (
    <>
      <Dialog
        open={open}
        onOpenChange={(nextOpen) => {
          if (!cancelMutation.isPending) {
            onOpenChange(nextOpen);
          }
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Booking Details</DialogTitle>
            <DialogDescription>
              Verified pass summary and reservation breakdown.
            </DialogDescription>
          </DialogHeader>

          {isPending ? (
            <div className="flex flex-col gap-3 py-2">
              <Skeleton className="h-6 w-40" />
              <Skeleton className="h-24 w-full rounded-lg" />
              <Skeleton className="h-28 w-full rounded-lg" />
            </div>
          ) : isError || !booking ? (
            <div className="flex flex-col items-start gap-3 rounded-lg border border-border p-4">
              <p className="text-sm font-medium text-destructive">
                {axios.isAxiosError<ApiErrorResponse>(error)
                  ? error.response?.data?.message || "Could not load booking."
                  : "Could not load booking."}
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => refetch()}
              >
                <RefreshCw className="size-3.5" />
                <span>Retry</span>
              </Button>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-muted/40 p-3">
                <div>
                  <span className="block text-xs text-muted-foreground">
                    Booking Code
                  </span>
                  <span className="font-mono text-sm font-semibold text-foreground">
                    {booking.bookingCode}
                  </span>
                </div>
                <Badge
                  variant={
                    booking.status === "confirmed" ? "secondary" : "destructive"
                  }
                  className="capitalize"
                >
                  {booking.status}
                </Badge>
              </div>

              <dl className="flex flex-col gap-2.5 text-sm">
                <div className="flex items-start justify-between gap-3">
                  <dt className="inline-flex shrink-0 items-center gap-2 text-muted-foreground">
                    <Ticket className="size-4" />
                    <span>Event</span>
                  </dt>
                  <dd className="min-w-0 text-right font-medium text-foreground wrap-break-word">
                    {booking.event.name} ({booking.event.eventCode})
                  </dd>
                </div>

                <div className="flex items-start justify-between gap-3">
                  <dt className="inline-flex shrink-0 items-center gap-2 text-muted-foreground">
                    <Calendar className="size-4" />
                    <span>Event Date</span>
                  </dt>
                  <dd className="min-w-0 text-right text-foreground tabular-nums">
                    {formatBookingDateTime(booking.event.dateTime).shortDate} ·{" "}
                    {formatBookingDateTime(booking.event.dateTime).time}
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
                    <User className="size-4" />
                    <span>Attendee</span>
                  </dt>
                  <dd className="min-w-0 text-right text-foreground wrap-break-word">
                    {booking.attendeeName}
                    {booking.user?.email ? (
                      <span className="block break-all text-xs text-muted-foreground">
                        {booking.user.email}
                      </span>
                    ) : null}
                  </dd>
                </div>

                <div className="flex items-start justify-between gap-3 border-t border-border pt-2.5">
                  <dt className="inline-flex shrink-0 items-center gap-2 text-muted-foreground">
                    <CreditCard className="size-4" />
                    <span>
                      Total ({booking.quantity} ×{" "}
                      {formatBookingAmount(booking.unitPrice)})
                    </span>
                  </dt>
                  <dd className="min-w-0 text-right font-semibold text-foreground tabular-nums">
                    {formatBookingAmount(booking.totalPrice)}
                  </dd>
                </div>
              </dl>

              <DialogFooter>
                {canCancel && (
                  <Button
                    type="button"
                    variant="destructive"
                    onClick={() => setConfirmCancelOpen(true)}
                  >
                    Cancel Booking
                  </Button>
                )}
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onOpenChange(false)}
                >
                  Close
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={confirmCancelOpen}
        onOpenChange={(nextOpen) => {
          if (!cancelMutation.isPending) {
            setConfirmCancelOpen(nextOpen);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel customer booking?</AlertDialogTitle>
            <AlertDialogDescription>
              {booking ? (
                <>
                  Booking{" "}
                  <span className="font-mono font-medium text-foreground">
                    {booking.bookingCode}
                  </span>{" "}
                  for {booking.attendeeName} will be cancelled and{" "}
                  {booking.quantity} seat{booking.quantity > 1 ? "s" : ""} will
                  be returned to {booking.event.name}.
                </>
              ) : null}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={cancelMutation.isPending}>
              Keep Booking
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={handleConfirmCancel}
              disabled={cancelMutation.isPending}
            >
              {cancelMutation.isPending ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  <span>Cancelling...</span>
                </>
              ) : (
                <span>Confirm Cancel</span>
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

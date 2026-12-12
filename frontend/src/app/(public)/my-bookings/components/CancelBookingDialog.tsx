"use client";

import { Loader2 } from "lucide-react";
import type { BookingItem } from "@/api/bookings.api";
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

export function CancelBookingDialog({
  booking,
  open,
  onOpenChange,
  onConfirm,
  isPending,
}: {
  booking: BookingItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  isPending: boolean;
}) {
  if (!booking) return null;

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Cancel this booking?</AlertDialogTitle>
          <AlertDialogDescription>
            Your digital pass for{" "}
            <span className="font-medium text-foreground">
              {booking.event.name}
            </span>{" "}
            (<span className="font-mono">{booking.bookingCode}</span>,{" "}
            {booking.quantity} ticket{booking.quantity > 1 ? "s" : ""}) will be
            cancelled and your seats will be released back to the event.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>
            Keep Ticket
          </AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            onClick={onConfirm}
            disabled={isPending}
          >
            {isPending ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                <span>Cancelling...</span>
              </>
            ) : (
              <span>Cancel Booking</span>
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

"use client";

import { Download, Loader2, Trash2 } from "lucide-react";
import { domToPng } from "modern-screenshot";
import { useEffect, useRef, useState } from "react";
import { sileo } from "sileo";
import type { BookingItem } from "@/api/bookings.api";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { isCancellableBooking, isConfirmedBooking } from "@/lib/booking-format";
import { DigitalTicketCard } from "./DigitalTicketCard";

export function TicketQrDialog({
  booking,
  open,
  onOpenChange,
  onRequestCancel,
  isCancelling = false,
}: {
  booking: BookingItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRequestCancel: (booking: BookingItem) => void;
  isCancelling?: boolean;
}) {
  const contentRef = useRef<HTMLDivElement | null>(null);
  const ticketRef = useRef<HTMLElement | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  useEffect(() => {
    if (open && contentRef.current) {
      contentRef.current.scrollTop = 0;
    }
  }, [open]);

  if (!booking || !isConfirmedBooking(booking)) return null;

  const canCancel = isCancellableBooking(booking);

  async function handleDownloadTicket() {
    if (!ticketRef.current || !booking) return;

    try {
      setIsDownloading(true);
      const dataUrl = await domToPng(ticketRef.current, {
        scale: 2,
      });

      const link = document.createElement("a");
      link.download = `ticket_${booking.bookingCode}.png`;
      link.href = dataUrl;
      link.click();

      sileo.success({
        title: `Digital ticket ${booking.bookingCode} downloaded`,
      });
    } catch {
      sileo.error({
        title: "Failed to download digital ticket. Please try again.",
      });
    } finally {
      setIsDownloading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent ref={contentRef} className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="pr-8 wrap-break-word">
            {booking.event.name}
          </DialogTitle>
          <DialogDescription>
            Present this QR pass at the venue entrance for check-in.
          </DialogDescription>
        </DialogHeader>

        <div className="min-w-0 rounded-xl bg-panel p-2.5 sm:p-3 dark:bg-background">
          <DigitalTicketCard
            ref={ticketRef}
            booking={booking}
            cutoutClassName="fill-panel dark:fill-background"
          />
        </div>

        <div className="flex flex-col gap-2 pt-1">
          <Button
            type="button"
            size="lg"
            className="w-full"
            onClick={handleDownloadTicket}
            disabled={isDownloading || isCancelling}
          >
            {isDownloading ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                <span>Preparing ticket PNG...</span>
              </>
            ) : (
              <>
                <Download className="size-4" />
                <span>Download Ticket</span>
              </>
            )}
          </Button>

          {canCancel && (
            <Button
              type="button"
              variant="destructive"
              size="lg"
              className="w-full"
              onClick={() => onRequestCancel(booking)}
              disabled={isDownloading || isCancelling}
            >
              <Trash2 className="size-4" />
              <span>Cancel Ticket</span>
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

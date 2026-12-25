import type { BookingFilterStatus, BookingStatus } from "@/api/bookings.api";
import { Badge } from "@/components/ui/badge";
import { getBookingStatusLabel } from "@/lib/booking-format";
import { cn } from "@/lib/utils";

export function BookingStatusBadge({
  status,
  className,
}: {
  status: BookingStatus | BookingFilterStatus;
  className?: string;
}) {
  const isPending =
    status === "payment_initiated" ||
    status === "payment_failed" ||
    status === "payment_success";
  const isNeutral = status === "expired" || status === "cancelled";

  return (
    <Badge
      variant="outline"
      className={cn(
        "shrink-0",
        isPending &&
          "border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-200",
        status === "confirmed" &&
          "border-success/30 bg-success/10 text-success",
        isNeutral && "border-border bg-muted text-muted-foreground",
        className,
      )}
    >
      {getBookingStatusLabel(status)}
    </Badge>
  );
}

import { Ticket } from "lucide-react";
import type { EventItem } from "@/api/events.api";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export function EventHeroSection({ event }: { event: EventItem }) {
  const isSoldOut = event.seatsAvailable <= 0;
  const isLowStock = !isSoldOut && event.seatsAvailable <= 10;

  return (
    <div className="flex flex-col gap-6">
      <div className="relative aspect-16/9 w-full overflow-hidden rounded-xl border border-border bg-muted">
        {event.imageUrl ? (
          // biome-ignore lint/performance/noImgElement: Event banners load from local Express /uploads proxy
          <img
            src={event.imageUrl}
            alt={event.name}
            className="size-full object-cover"
          />
        ) : (
          <div className="flex size-full flex-col items-center justify-center gap-3 bg-linear-to-br from-primary/15 via-muted to-background p-6 text-center">
            <span className="inline-flex size-14 items-center justify-center rounded-2xl border border-border bg-card shadow-sm">
              <Ticket className="size-7 text-primary" />
            </span>
            <span className="font-mono text-xs text-muted-foreground">
              {event.eventCode}
            </span>
          </div>
        )}
        <div className="absolute top-4 left-4 flex items-center gap-2">
          <Badge
            variant="secondary"
            className="bg-background/90 capitalize backdrop-blur-sm"
          >
            {event.category}
          </Badge>
        </div>
        {isSoldOut && (
          <div className="absolute top-4 right-4">
            <Badge
              variant="destructive"
              className="bg-destructive text-white shadow-sm dark:text-white"
            >
              Sold out
            </Badge>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded bg-muted px-2 py-0.5 font-mono text-xs text-muted-foreground">
            {event.eventCode}
          </span>
          <span
            className={cn(
              "text-xs font-medium tabular-nums",
              isSoldOut
                ? "text-destructive"
                : isLowStock
                  ? "text-amber-600 dark:text-amber-400"
                  : "text-success",
            )}
          >
            {isSoldOut
              ? `Sold out · 0 of ${event.totalSeats} seats available`
              : isLowStock
                ? `Only ${event.seatsAvailable} of ${event.totalSeats} seats left`
                : `${event.seatsAvailable} of ${event.totalSeats} seats available`}
          </span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground wrap-break-word sm:text-3xl">
          {event.name}
        </h1>
      </div>
    </div>
  );
}

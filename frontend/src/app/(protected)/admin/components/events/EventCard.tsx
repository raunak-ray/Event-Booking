import { ArrowRight, Ticket } from "lucide-react";
import Link from "next/link";
import type { EventItem } from "@/api/events.api";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { encodeEventCode } from "@/lib/event-id";
import { cn } from "@/lib/utils";

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const dateFormatter = new Intl.DateTimeFormat("en-IN", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

export function EventCard({ event }: { event: EventItem }) {
  const soldSeats = Math.max(0, event.totalSeats - event.seatsAvailable);
  const revenue = soldSeats * event.ticketPrice;
  const href = `/admin/events/${encodeEventCode(event.eventCode)}`;

  const seatStatus =
    event.seatsAvailable <= 0
      ? { label: "Sold out", tone: "text-destructive" }
      : event.seatsAvailable <= 10
        ? {
            label: `${event.seatsAvailable} seats left`,
            tone: "text-amber-600 dark:text-amber-400",
          }
        : {
            label: `${event.seatsAvailable} seats left`,
            tone: "text-emerald-600 dark:text-emerald-400",
          };

  return (
    <Link
      href={href}
      className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card shadow-sm transition-all hover:border-primary/50 hover:shadow-md"
    >
      <div className="aspect-16/10 w-full overflow-hidden border-b border-border bg-muted">
        {event.imageUrl ? (
          // biome-ignore lint/performance/noImgElement: Event banners load from local Express /uploads proxy
          <img
            src={event.imageUrl}
            alt={event.name}
            className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="flex size-full items-center justify-center text-muted-foreground">
            <Ticket className="size-8 opacity-40" />
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between gap-4 p-5">
        <div>
          <div className="flex items-center justify-between gap-2">
            <Badge variant="secondary" className="capitalize">
              {event.category}
            </Badge>
            <span className="font-mono text-xs text-muted-foreground">
              {event.eventCode}
            </span>
          </div>
          <h3 className="mt-3 text-base font-semibold tracking-tight text-foreground">
            {event.name}
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {dateFormatter.format(new Date(event.dateTime))} · {event.venue}
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-3 gap-2 border-t border-border pt-3">
            <div>
              <span className="block text-xs text-muted-foreground">Price</span>
              <span className="mt-0.5 block text-sm font-semibold tabular-nums">
                {currencyFormatter.format(event.ticketPrice)}
              </span>
            </div>
            <div>
              <span className="block text-xs text-muted-foreground">Sold</span>
              <span className="mt-0.5 block text-sm font-semibold tabular-nums">
                {soldSeats}/{event.totalSeats}
              </span>
            </div>
            <div>
              <span className="block text-xs text-muted-foreground">
                Revenue
              </span>
              <span className="mt-0.5 block text-sm font-semibold tabular-nums">
                {currencyFormatter.format(revenue)}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-dashed border-border pt-3">
            <span
              className={cn(
                "text-xs font-medium tabular-nums",
                seatStatus.tone,
              )}
            >
              {seatStatus.label}
            </span>
            <span className="inline-flex items-center gap-1 text-sm font-medium text-primary">
              <span>View Bookings</span>
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}

export function EventCardSkeleton() {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card shadow-sm">
      <Skeleton className="aspect-16/10 w-full rounded-none" />
      <div className="flex flex-1 flex-col justify-between gap-4 p-5">
        <div>
          <div className="flex items-center justify-between">
            <Skeleton className="h-5 w-20 rounded-full" />
            <Skeleton className="h-4 w-24" />
          </div>
          <Skeleton className="mt-3 h-5 w-3/4" />
          <Skeleton className="mt-2 h-4 w-5/6" />
        </div>
        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-3 gap-2 border-t border-border pt-3">
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-9 w-full" />
          </div>
          <div className="flex items-center justify-between border-t border-dashed border-border pt-3">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-4 w-28" />
          </div>
        </div>
      </div>
    </div>
  );
}

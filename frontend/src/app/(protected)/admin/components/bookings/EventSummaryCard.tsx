import { Calendar, MapPin, Tag, Ticket } from "lucide-react";
import type { EventItem } from "@/api/events.api";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
});

const revenueFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const dateTimeFormatter = new Intl.DateTimeFormat("en-IN", {
  month: "short",
  day: "numeric",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

export function EventSummaryCard({ event }: { event: EventItem }) {
  const soldSeats = Math.max(0, event.totalSeats - event.seatsAvailable);
  const revenue = soldSeats * event.ticketPrice;

  return (
    <Card>
      <CardContent className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
        <div className="flex min-w-0 flex-1 flex-col gap-4 sm:flex-row sm:items-center">
          <div className="h-36 w-full shrink-0 overflow-hidden rounded-lg border border-border bg-muted sm:h-24 sm:w-28">
            {event.imageUrl ? (
              // biome-ignore lint/performance/noImgElement: Event banners load from Express /uploads proxy
              <img
                src={event.imageUrl}
                alt={event.name}
                className="size-full object-cover"
              />
            ) : (
              <div className="flex size-full items-center justify-center text-muted-foreground">
                <Ticket className="size-6 opacity-40" />
              </div>
            )}
          </div>

          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary" className="capitalize">
                {event.category}
              </Badge>
              <span className="font-mono text-xs text-muted-foreground">
                {event.eventCode}
              </span>
            </div>

            <h2 className="text-xl font-semibold tracking-tight text-foreground wrap-break-word">
              {event.name}
            </h2>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="size-3.5" />
                <span>
                  {dateTimeFormatter.format(new Date(event.dateTime))}
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-3.5" />
                <span>{event.venue}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Tag className="size-3.5" />
                <span>
                  {currencyFormatter.format(event.ticketPrice)} / ticket
                </span>
              </span>
            </div>
          </div>
        </div>

        <div className="grid shrink-0 grid-cols-3 gap-3 border-t border-border pt-4 sm:gap-6 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
          <div className="min-w-0">
            <span className="block text-xs text-muted-foreground">
              Tickets Sold
            </span>
            <span className="mt-0.5 block text-base font-semibold tabular-nums sm:text-lg">
              {soldSeats}/{event.totalSeats}
            </span>
          </div>
          <div className="min-w-0">
            <span className="block text-xs text-muted-foreground">
              Seats Left
            </span>
            <span
              className={cn(
                "mt-0.5 block text-base font-semibold tabular-nums sm:text-lg",
                event.seatsAvailable <= 0
                  ? "text-destructive"
                  : "text-emerald-600 dark:text-emerald-400",
              )}
            >
              {event.seatsAvailable}
            </span>
          </div>
          <div className="min-w-0">
            <span className="block text-xs text-muted-foreground">Revenue</span>
            <span className="mt-0.5 block text-base font-semibold tabular-nums sm:text-lg">
              {revenueFormatter.format(revenue)}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function EventSummaryCardSkeleton() {
  return (
    <Card>
      <CardContent className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
        <div className="flex min-w-0 flex-1 flex-col gap-4 sm:flex-row sm:items-center">
          <Skeleton className="h-36 w-full shrink-0 rounded-lg sm:h-24 sm:w-28" />
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <Skeleton className="h-5 w-20 rounded-full" />
              <Skeleton className="h-4 w-24" />
            </div>
            <Skeleton className="h-6 w-64" />
            <Skeleton className="h-4 w-80 max-w-full" />
          </div>
        </div>

        <div className="grid shrink-0 grid-cols-3 gap-6 border-t border-border pt-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
          <Skeleton className="h-11 w-16" />
          <Skeleton className="h-11 w-14" />
          <Skeleton className="h-11 w-20" />
        </div>
      </CardContent>
    </Card>
  );
}

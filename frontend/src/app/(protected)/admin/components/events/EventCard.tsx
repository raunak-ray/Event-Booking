import { ArrowRight, Pencil, Plus, Ticket, Trash2 } from "lucide-react";
import Link from "next/link";
import type { EventItem } from "@/api/events.api";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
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

export function EventCard({
  event,
  onAddSeats,
  onDelete,
}: {
  event: EventItem;
  onAddSeats: (event: EventItem) => void;
  onDelete: (event: EventItem) => void;
}) {
  const soldSeats = Math.max(0, event.totalSeats - event.seatsAvailable);
  const revenue = soldSeats * event.ticketPrice;
  const encodedCode = encodeEventCode(event.eventCode);
  const href = `/admin/events/${encodedCode}`;
  const editHref = `/admin/events/${encodedCode}/edit`;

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
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card shadow-sm transition-all hover:border-primary/50 hover:shadow-md">
      <Link
        href={href}
        className="block aspect-16/10 w-full overflow-hidden border-b border-border bg-muted"
      >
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
      </Link>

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
          <Link href={href} className="mt-3 block">
            <h3 className="text-base font-semibold tracking-tight text-foreground transition-colors hover:text-primary">
              {event.name}
            </h3>
          </Link>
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
            <Link
              href={href}
              className="inline-flex items-center gap-1 text-sm font-medium text-primary underline-offset-4 hover:underline"
            >
              <span>View Bookings</span>
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          <div className="flex items-center gap-1.5 border-t border-border pt-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="flex-1"
              onClick={() => onAddSeats(event)}
            >
              <Plus className="size-3.5" />
              <span>Add Seats</span>
            </Button>
            <Link
              href={editHref}
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              <Pencil className="size-3.5" />
              <span>Edit</span>
            </Link>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={`Delete ${event.name}`}
              onClick={() => onDelete(event)}
              className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
            >
              <Trash2 className="size-3.5" />
            </Button>
          </div>
        </div>
      </div>
    </article>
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
          <div className="flex items-center gap-1.5 border-t border-border pt-3">
            <Skeleton className="h-8 flex-1" />
            <Skeleton className="h-8 w-16" />
            <Skeleton className="size-8" />
          </div>
        </div>
      </div>
    </div>
  );
}

import { ArrowRight, Calendar, MapPin, Ticket } from "lucide-react";
import Link from "next/link";
import type { EventItem } from "@/api/events.api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { encodeEventCode } from "@/lib/event-id";
import { cn } from "@/lib/utils";
import { TicketCutout } from "./TicketCutout";

const LOW_STOCK_THRESHOLD = 10;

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

const timeFormatter = new Intl.DateTimeFormat("en-IN", {
  hour: "numeric",
  minute: "2-digit",
});

type SeatState = {
  status: "sold-out" | "low-stock" | "available";
  label: string;
  tone: string;
};

function getSeatState(seatsAvailable: number): SeatState {
  if (seatsAvailable <= 0) {
    return {
      status: "sold-out",
      label: "Sold out",
      tone: "text-destructive",
    };
  }

  if (seatsAvailable <= LOW_STOCK_THRESHOLD) {
    return {
      status: "low-stock",
      label: `Only ${seatsAvailable} left`,
      tone: "text-amber-600 dark:text-amber-400",
    };
  }

  return {
    status: "available",
    label: `${seatsAvailable} seats left`,
    tone: "text-success",
  };
}

function formatTicketPrice(price: number): string {
  if (price === 0) {
    return "Free";
  }

  return currencyFormatter.format(price);
}

export function PublicEventCard({ event }: { event: EventItem }) {
  const seatState = getSeatState(event.seatsAvailable);
  const isSoldOut = seatState.status === "sold-out";
  const href = `/events/${encodeEventCode(event.eventCode)}`;

  return (
    <Card className="group flex h-full flex-col gap-0 overflow-visible rounded-2xl py-0 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <EventMedia event={event} isSoldOut={isSoldOut} />
      <EventCardBody event={event} seatState={seatState} />
      <TicketCutout className="my-1" />
      <EventCardStub event={event} href={href} isSoldOut={isSoldOut} />
    </Card>
  );
}

function EventCardBody({
  event,
  seatState,
}: {
  event: EventItem;
  seatState: SeatState;
}) {
  return (
    <div className="flex flex-1 flex-col gap-5 px-6 pt-6 pb-5">
      <div className="flex items-center justify-between gap-3">
        <span className="font-mono text-[11px] tracking-[0.16em] text-muted-foreground uppercase">
          {event.eventCode}
        </span>
        <EventSeatStatus seatState={seatState} />
      </div>

      <h2 className="line-clamp-2 text-xl leading-snug font-semibold tracking-tight text-foreground">
        {event.name}
      </h2>

      <EventMeta event={event} />
    </div>
  );
}

function EventSeatStatus({ seatState }: { seatState: SeatState }) {
  return (
    <span className={cn("text-xs font-medium tabular-nums", seatState.tone)}>
      {seatState.label}
    </span>
  );
}

function EventCardStub({
  event,
  href,
  isSoldOut,
}: {
  event: EventItem;
  href: string;
  isSoldOut: boolean;
}) {
  return (
    <div className="flex items-end justify-between gap-4 px-6 pt-2 pb-6">
      <EventPrice price={event.ticketPrice} />
      <EventActions href={href} isSoldOut={isSoldOut} />
    </div>
  );
}

function EventMedia({
  event,
  isSoldOut,
}: {
  event: EventItem;
  isSoldOut: boolean;
}) {
  return (
    <div className="relative aspect-16/10 w-full overflow-hidden rounded-t-2xl bg-muted">
      <EventImage imageUrl={event.imageUrl} name={event.name} />

      <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-4">
        <Badge
          variant="secondary"
          className="bg-background/90 capitalize backdrop-blur-sm"
        >
          {event.category}
        </Badge>
      </div>
    </div>
  );
}

function EventImage({
  imageUrl,
  name,
}: {
  imageUrl: string | null;
  name: string;
}) {
  if (!imageUrl) {
    return (
      <div className="flex size-full items-center justify-center text-muted-foreground">
        <Ticket className="size-10 opacity-35" />
      </div>
    );
  }

  return (
    // biome-ignore lint/performance/noImgElement: Event banners load from local Express /uploads proxy
    <img
      src={imageUrl}
      alt={name}
      className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
    />
  );
}

function EventMeta({ event }: { event: EventItem }) {
  const eventDate = new Date(event.dateTime);

  return (
    <div className="flex flex-col gap-2.5 text-sm text-muted-foreground">
      <div className="flex items-center gap-2.5">
        <Calendar className="size-4 shrink-0 text-muted-foreground/70" />
        <span>
          {dateFormatter.format(eventDate)} · {timeFormatter.format(eventDate)}
        </span>
      </div>
      <div className="flex items-center gap-2.5">
        <MapPin className="size-4 shrink-0 text-muted-foreground/70" />
        <span className="truncate">{event.venue}</span>
      </div>
    </div>
  );
}

function EventPrice({ price }: { price: number }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-[10px] font-medium tracking-[0.16em] text-muted-foreground uppercase">
        Ticket price
      </span>
      <span className="text-xl font-semibold tabular-nums text-foreground">
        {formatTicketPrice(price)}
      </span>
    </div>
  );
}

function EventActions({
  href,
  isSoldOut,
}: {
  href: string;
  isSoldOut: boolean;
}) {
  if (isSoldOut) {
    return (
      <Button variant="secondary" size="sm" disabled>
        Sold out
      </Button>
    );
  }

  return (
    <Button render={<Link href={href} />} nativeButton={false} size="sm">
      Book tickets
      <ArrowRight className="size-3.5" />
    </Button>
  );
}

export function PublicEventCardSkeleton() {
  return (
    <Card className="flex h-full flex-col gap-0 rounded-2xl py-0 shadow-sm">
      <Skeleton className="aspect-16/10 w-full rounded-none rounded-t-2xl" />
      <div className="flex flex-col gap-5 px-6 pt-6 pb-5">
        <div className="flex items-center justify-between gap-3">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-20" />
        </div>
        <div className="flex flex-col gap-2">
          <Skeleton className="h-6 w-4/5" />
          <Skeleton className="h-6 w-3/5" />
        </div>
        <div className="flex flex-col gap-2.5">
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      </div>
      <div className="my-3 border-t border-dashed border-border" />
      <div className="flex items-center justify-between gap-4 px-6 pt-2 pb-6">
        <div className="flex flex-col gap-1.5">
          <Skeleton className="h-3 w-16" />
          <Skeleton className="h-6 w-20" />
        </div>
        <Skeleton className="h-8 w-28" />
      </div>
    </Card>
  );
}

export function PublicEventsGridSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: Static loading placeholders
        <PublicEventCardSkeleton key={index} />
      ))}
    </div>
  );
}

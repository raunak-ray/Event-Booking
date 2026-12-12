"use client";

import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
  Ticket,
} from "lucide-react";
import Link from "next/link";
import { type FormEvent, useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { TicketCutout } from "../../../components/TicketCutout";

type DummyEventDetails = {
  eventCode: string;
  name: string;
  category: string;
  dateLabel: string;
  timeLabel: string;
  venue: string;
  address: string;
  ticketPrice: number;
  totalSeats: number;
  seatsAvailable: number;
  description: string[];
  highlights: string[];
};

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

function buildDummyEvent(eventCode: string): DummyEventDetails {
  return {
    eventCode,
    name: `Ticketry Live Showcase (${eventCode})`,
    category: "Conference & Live",
    dateLabel: "Saturday, Nov 14, 2026",
    timeLabel: "6:30 PM – 10:00 PM IST",
    venue: "Indiranagar Pavilion, Bengaluru",
    address: "100 Feet Road, HAL 2nd Stage, Bengaluru 560038",
    ticketPrice: 1499,
    totalSeats: 250,
    seatsAvailable: 42,
    description: [
      "Experience an evening of live keynotes, interactive stage sessions, and curated community networking hosted at the Indiranagar Pavilion.",
      "Every booking generates an instant Ticketry digital pass with verifiable seat allocation. Show your booking confirmation at the venue check-in desk for fast-track entry.",
    ],
    highlights: [
      "Instant digital pass issued upon booking",
      "Reserved seating inside the main auditorium",
      "Complimentary welcome refreshments at check-in",
      "Up to 10 tickets per booking transaction",
    ],
  };
}

export function EventDetailsView({ eventCode }: { eventCode: string }) {
  const event = buildDummyEvent(eventCode);
  const maxSelectable = Math.max(1, Math.min(10, event.seatsAvailable));

  const [quantity, setQuantity] = useState(1);
  const [attendeeName, setAttendeeName] = useState("");
  const [nameError, setNameError] = useState<string | null>(null);
  const [bookedRef, setBookedRef] = useState<string | null>(null);

  const subtotal = quantity * event.ticketPrice;
  const bookingFee = 0;
  const total = subtotal + bookingFee;

  function handleQuantityChange(delta: number) {
    setQuantity((prev) => Math.min(maxSelectable, Math.max(1, prev + delta)));
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = attendeeName.trim();
    if (trimmed.length < 2) {
      setNameError("Please enter attendee full name (at least 2 characters).");
      return;
    }

    setNameError(null);
    const codePrefix = event.eventCode
      .replace(/[^A-Z0-9]/gi, "")
      .slice(0, 4)
      .toUpperCase();
    const previewRef = `TKT-${codePrefix}-${String(quantity).padStart(2, "0")}X`;
    setBookedRef(previewRef);
    toast.success("Booking preview confirmed (dummy data)", {
      description: `${quantity} pass${quantity > 1 ? "es" : ""} reserved for ${trimmed} · Total ${currencyFormatter.format(total)}`,
    });
  }

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className={buttonVariants({ variant: "ghost", size: "sm" })}
        >
          <ArrowLeft className="size-4" />
          <span>Back to Events</span>
        </Link>
        <Badge variant="outline" className="font-mono text-xs">
          Preview mode · Dummy details
        </Badge>
      </div>

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        {/* Left: Event Info */}
        <div className="flex flex-col gap-6 lg:col-span-7 xl:col-span-8">
          <div className="relative aspect-16/9 w-full overflow-hidden rounded-xl border border-border bg-muted">
            <div className="flex size-full flex-col items-center justify-center gap-3 bg-linear-to-br from-primary/15 via-muted to-background p-6 text-center">
              <span className="inline-flex size-14 items-center justify-center rounded-2xl border border-border bg-card shadow-sm">
                <Ticket className="size-7 text-primary" />
              </span>
              <span className="font-mono text-xs text-muted-foreground">
                {event.eventCode}
              </span>
            </div>
            <div className="absolute top-4 left-4 flex items-center gap-2">
              <Badge
                variant="secondary"
                className="bg-background/90 backdrop-blur-sm"
              >
                {event.category}
              </Badge>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded bg-muted px-2 py-0.5 font-mono text-xs text-muted-foreground">
                {event.eventCode}
              </span>
              <span className="text-xs font-medium text-success">
                {event.seatsAvailable} of {event.totalSeats} seats available
              </span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {event.name}
            </h1>
          </div>

          <Card>
            <CardContent className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="flex items-start gap-3">
                <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-muted/60">
                  <Calendar className="size-4 text-primary" />
                </span>
                <div>
                  <p className="text-xs font-medium text-muted-foreground">
                    Date &amp; Time
                  </p>
                  <p className="mt-0.5 text-sm font-medium text-foreground">
                    {event.dateLabel}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Clock className="size-3" />
                    <span>{event.timeLabel}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-muted/60">
                  <MapPin className="size-4 text-primary" />
                </span>
                <div>
                  <p className="text-xs font-medium text-muted-foreground">
                    Venue Location
                  </p>
                  <p className="mt-0.5 text-sm font-medium text-foreground">
                    {event.venue}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {event.address}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>About this event</CardTitle>
              <CardDescription>
                Schedule overview, entry guidelines, and pass inclusions.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              {event.description.map((paragraph) => (
                <p
                  key={paragraph}
                  className="text-sm leading-relaxed text-muted-foreground"
                >
                  {paragraph}
                </p>
              ))}

              <div className="mt-2 border-t border-border pt-4">
                <p className="mb-3 text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  Pass Highlights
                </p>
                <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {event.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-2 text-sm text-foreground"
                    >
                      <CheckCircle2 className="size-4 shrink-0 text-success" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right: Sticky Ticket Summary & Booking Form */}
        <aside className="lg:sticky lg:top-6 lg:col-span-5 xl:col-span-4">
          <Card className="overflow-visible shadow-sm">
            <CardHeader className="border-b border-border pb-4">
              <div className="flex items-baseline justify-between gap-2">
                <CardTitle>Reserve Tickets</CardTitle>
                <span className="text-lg font-bold tabular-nums text-foreground">
                  {currencyFormatter.format(event.ticketPrice)}
                  <span className="text-xs font-normal text-muted-foreground">
                    {" "}
                    / ticket
                  </span>
                </span>
              </div>
              <CardDescription>
                Select your pass quantity and attendee details below.
              </CardDescription>
            </CardHeader>

            <CardContent className="pt-4">
              <form
                onSubmit={handleSubmit}
                noValidate
                className="flex flex-col gap-5"
              >
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <Label className="text-sm">Number of tickets</Label>
                    <span className="text-xs text-muted-foreground tabular-nums">
                      Max {maxSelectable} per booking
                    </span>
                  </div>
                  <div className="flex items-center justify-between rounded-lg border border-border bg-muted/30 p-1.5">
                    <Button
                      type="button"
                      variant="outline"
                      size="icon-sm"
                      aria-label="Decrease ticket quantity"
                      onClick={() => handleQuantityChange(-1)}
                      disabled={quantity <= 1}
                    >
                      <Minus className="size-3.5" />
                    </Button>
                    <span
                      data-testid="ticket-quantity"
                      className="font-mono text-base font-semibold tabular-nums"
                    >
                      {quantity}
                    </span>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon-sm"
                      aria-label="Increase ticket quantity"
                      onClick={() => handleQuantityChange(1)}
                      disabled={quantity >= maxSelectable}
                    >
                      <Plus className="size-3.5" />
                    </Button>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="attendee-name" className="text-sm">
                    Attendee full name
                  </Label>
                  <Input
                    id="attendee-name"
                    type="text"
                    value={attendeeName}
                    onChange={(e) => {
                      setAttendeeName(e.target.value);
                      if (nameError) setNameError(null);
                    }}
                    placeholder="e.g. Aarav Sharma"
                    aria-invalid={Boolean(nameError)}
                  />
                  {nameError && (
                    <p className="text-xs text-destructive">{nameError}</p>
                  )}
                </div>

                {/* Perforated ticket-stub divider */}
                <div className="-mx-4">
                  <TicketCutout />
                </div>

                <div className="flex flex-col gap-2 text-sm">
                  <div className="flex items-center justify-between text-muted-foreground">
                    <span>
                      Passes ({quantity} ×{" "}
                      {currencyFormatter.format(event.ticketPrice)})
                    </span>
                    <span className="tabular-nums">
                      {currencyFormatter.format(subtotal)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-muted-foreground">
                    <span>Platform fee</span>
                    <span className="text-success tabular-nums">Free</span>
                  </div>
                  <div className="mt-1 flex items-center justify-between border-t border-border pt-2.5 text-base font-semibold text-foreground">
                    <span>Total payable</span>
                    <span data-testid="booking-total" className="tabular-nums">
                      {currencyFormatter.format(total)}
                    </span>
                  </div>
                </div>

                <Button type="submit" size="lg" className="w-full">
                  Confirm &amp; Book Tickets
                </Button>

                {bookedRef && (
                  <div className="rounded-lg border border-success/30 bg-success/10 p-3 text-xs text-success">
                    Preview pass generated:{" "}
                    <span className="font-mono font-semibold">{bookedRef}</span>{" "}
                    for {attendeeName.trim()} ({quantity} ticket
                    {quantity > 1 ? "s" : ""}).
                  </div>
                )}

                <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
                  <ShieldCheck className="size-3.5" />
                  <span>Instant digital pass preview · Dummy booking flow</span>
                </p>
              </form>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}

export function EventDetailsSkeleton() {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-8 sm:px-6">
      <Skeleton className="h-8 w-36" />
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="flex flex-col gap-6 lg:col-span-7 xl:col-span-8">
          <Skeleton className="aspect-16/9 w-full rounded-xl" />
          <Skeleton className="h-9 w-2/3" />
          <Skeleton className="h-28 w-full rounded-xl" />
          <Skeleton className="h-56 w-full rounded-xl" />
        </div>
        <div className="lg:col-span-5 xl:col-span-4">
          <Skeleton className="h-96 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}

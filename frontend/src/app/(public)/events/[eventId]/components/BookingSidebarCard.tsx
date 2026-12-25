"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import {
  AlertTriangle,
  CalendarOff,
  CheckCircle2,
  Clock,
  Loader2,
  LogIn,
  Minus,
  Plus,
  ShieldCheck,
  TicketX,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { sileo } from "sileo";
import type { ApiErrorResponse } from "@/api/auth.api";
import type { BookingItem } from "@/api/bookings.api";
import type { EventItem } from "@/api/events.api";
import { useMe } from "@/app/auth/hooks/useMe";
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
import { cn } from "@/lib/utils";
import { TicketCutout } from "../../../components/TicketCutout";
import { useCreateBooking } from "../hooks/useCreateBooking";
import {
  type CreateBookingFormValues,
  createBookingFormSchema,
} from "../schemas/booking.schema";

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

function formatPrice(amount: number): string {
  return amount === 0 ? "Free" : currencyFormatter.format(amount);
}

export function BookingSidebarCard({ event }: { event: EventItem }) {
  const router = useRouter();
  const { data: user, isPending: isAuthPending } = useMe();
  const createBookingMutation = useCreateBooking();
  const [createdBooking, setCreatedBooking] = useState<BookingItem | null>(
    null,
  );

  const isPastEvent = new Date(event.dateTime) <= new Date();
  const isSoldOut = event.seatsAvailable <= 0;
  const maxSelectable = Math.max(1, Math.min(10, event.seatsAvailable));

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    watch,
    formState: { errors, dirtyFields },
  } = useForm<CreateBookingFormValues>({
    resolver: zodResolver(createBookingFormSchema),
    defaultValues: {
      quantity: 1,
      attendeeName: "",
    },
  });

  useEffect(() => {
    if (user?.name && !dirtyFields.attendeeName) {
      setValue("attendeeName", user.name);
    }
  }, [user?.name, dirtyFields.attendeeName, setValue]);

  const quantity = watch("quantity");

  useEffect(() => {
    if (quantity > maxSelectable) {
      setValue("quantity", maxSelectable, { shouldValidate: true });
    }
  }, [quantity, maxSelectable, setValue]);

  const subtotal = quantity * event.ticketPrice;
  const total = subtotal;

  function handleQuantityChange(delta: number) {
    const next = Math.min(maxSelectable, Math.max(1, quantity + delta));
    setValue("quantity", next, { shouldValidate: true });
  }

  function onSubmit(values: CreateBookingFormValues) {
    createBookingMutation.mutate(
      {
        eventId: event.id,
        quantity: values.quantity,
        attendeeName: values.attendeeName,
      },
      {
        onSuccess: (res) => {
          const booking = res.data.booking;
          const isConfirmed = booking.status === "confirmed";
          setCreatedBooking(booking);

          if (isConfirmed) {
            sileo.success({
              title: res.message || "Tickets booked successfully",
              description: `${booking.bookingCode} · ${booking.quantity} pass${booking.quantity > 1 ? "es" : ""} confirmed (${formatPrice(booking.totalPrice)})`,
            });
            router.push("/my-bookings");
            return;
          }

          sileo.warning({
            title: res.message || "Tickets held for 7 minutes",
            description: `${booking.bookingCode} · ${booking.quantity} seat${booking.quantity > 1 ? "s are" : " is"} on hold. Complete payment before the timer ends or the seats will be released.`,
          });
          router.push("/my-bookings?tab=pending");
        },
        onError: (err) => {
          if (axios.isAxiosError<ApiErrorResponse>(err)) {
            const data = err.response?.data;
            if (data?.fields) {
              for (const item of data.fields) {
                if (
                  item.field === "attendeeName" ||
                  item.field === "quantity"
                ) {
                  setError(item.field, { message: item.message });
                }
              }
            }
            sileo.error({
              title:
                data?.message ||
                "Could not complete booking. Please try again.",
            });
            return;
          }
          sileo.error({
            title: "Could not complete booking. Please try again.",
          });
        },
      },
    );
  }

  return (
    <aside className="lg:sticky lg:top-6 lg:col-span-5 xl:col-span-4">
      <Card className="overflow-visible shadow-sm">
        <CardHeader className="border-b border-border pb-4">
          <div className="flex items-baseline justify-between gap-2">
            <CardTitle>Reserve Tickets</CardTitle>
            <span className="text-lg font-bold tabular-nums text-foreground">
              {formatPrice(event.ticketPrice)}
              {event.ticketPrice > 0 && (
                <span className="text-xs font-normal text-muted-foreground">
                  {" "}
                  / ticket
                </span>
              )}
            </span>
          </div>
          <CardDescription>
            {user
              ? event.ticketPrice === 0
                ? "Select your pass quantity and attendee details below."
                : "Select your pass quantity and attendee details. Tickets are held for 7 minutes while payment is pending."
              : "Sign in to your Ticketry account to book tickets."}
          </CardDescription>
        </CardHeader>

        <CardContent className="pt-4">
          {isAuthPending ? (
            <div className="flex flex-col gap-4">
              <Skeleton className="h-20 w-full rounded-lg" />
              <Skeleton className="h-10 w-full rounded-md" />
              <Skeleton className="h-10 w-full rounded-md" />
            </div>
          ) : !user ? (
            <div className="flex flex-col gap-4">
              <div
                role="alert"
                className="flex items-start gap-3 rounded-lg border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-900 dark:text-amber-200"
              >
                <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" />
                <div className="flex flex-col gap-1">
                  <p className="font-medium">Login required to book tickets</p>
                  <p className="text-xs leading-relaxed opacity-90">
                    You need to sign in before reserving passes for{" "}
                    <span className="font-medium">{event.name}</span>. Sign in
                    or create a free account to continue.
                  </p>
                </div>
              </div>

              <Link
                href="/auth"
                className={buttonVariants({ size: "lg", className: "w-full" })}
              >
                <LogIn className="size-4" />
                <span>Sign in to Book Tickets</span>
              </Link>
            </div>
          ) : isPastEvent ? (
            <div className="flex flex-col gap-4">
              <div className="flex items-start gap-3 rounded-lg border border-border bg-muted/50 p-4 text-sm text-muted-foreground">
                <CalendarOff className="mt-0.5 size-4 shrink-0" />
                <div>
                  <p className="font-medium text-foreground">Booking closed</p>
                  <p className="mt-1 text-xs leading-relaxed">
                    This event has already taken place. New ticket bookings are
                    no longer available.
                  </p>
                </div>
              </div>
              <Button type="button" size="lg" className="w-full" disabled>
                Event Ended
              </Button>
            </div>
          ) : isSoldOut ? (
            <div className="flex flex-col gap-4">
              <div className="flex items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
                <TicketX className="mt-0.5 size-4 shrink-0" />
                <div>
                  <p className="font-medium">Event sold out</p>
                  <p className="mt-1 text-xs leading-relaxed opacity-90">
                    All {event.totalSeats} seats for this event have been
                    booked.
                  </p>
                </div>
              </div>
              <Button
                type="button"
                variant="secondary"
                size="lg"
                className={cn("w-full")}
                disabled
              >
                Sold Out
              </Button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit(onSubmit)}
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
                    disabled={quantity <= 1 || createBookingMutation.isPending}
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
                    disabled={
                      quantity >= maxSelectable ||
                      createBookingMutation.isPending
                    }
                  >
                    <Plus className="size-3.5" />
                  </Button>
                </div>
                {errors.quantity && (
                  <p className="text-xs text-destructive">
                    {errors.quantity.message}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="attendee-name" className="text-sm">
                  Attendee full name
                </Label>
                <Input
                  id="attendee-name"
                  type="text"
                  placeholder="e.g. Aarav Sharma"
                  aria-invalid={Boolean(errors.attendeeName)}
                  disabled={createBookingMutation.isPending}
                  {...register("attendeeName")}
                />
                {errors.attendeeName && (
                  <p className="text-xs text-destructive">
                    {errors.attendeeName.message}
                  </p>
                )}
              </div>

              <div className="-mx-4">
                <TicketCutout />
              </div>

              <div className="flex flex-col gap-2 text-sm">
                <div className="flex items-center justify-between text-muted-foreground">
                  <span>
                    Passes ({quantity} × {formatPrice(event.ticketPrice)})
                  </span>
                  <span className="tabular-nums">{formatPrice(subtotal)}</span>
                </div>
                <div className="flex items-center justify-between text-muted-foreground">
                  <span>Platform fee</span>
                  <span className="text-success tabular-nums">Free</span>
                </div>
                <div className="mt-1 flex items-center justify-between border-t border-border pt-2.5 text-base font-semibold text-foreground">
                  <span>Total payable</span>
                  <span data-testid="booking-total" className="tabular-nums">
                    {formatPrice(total)}
                  </span>
                </div>
              </div>

              <Button
                type="submit"
                size="lg"
                className="w-full"
                disabled={createBookingMutation.isPending}
              >
                {createBookingMutation.isPending ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    <span>
                      {event.ticketPrice === 0
                        ? "Booking tickets..."
                        : "Reserving tickets..."}
                    </span>
                  </>
                ) : (
                  <span>
                    {event.ticketPrice === 0
                      ? "Book Free Tickets"
                      : "Reserve Tickets"}
                  </span>
                )}
              </Button>

              {createdBooking && (
                <div
                  className={
                    createdBooking.status === "confirmed"
                      ? "flex items-start gap-2.5 rounded-lg border border-success/30 bg-success/10 p-3 text-xs text-success"
                      : "flex items-start gap-2.5 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-900 dark:text-amber-200"
                  }
                >
                  {createdBooking.status === "confirmed" ? (
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
                  ) : (
                    <Clock className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" />
                  )}
                  <div>
                    <p className="font-medium">
                      {createdBooking.status === "confirmed"
                        ? "Booking confirmed!"
                        : "Seats held for 7 minutes"}
                    </p>
                    <p className="mt-0.5">
                      {createdBooking.status === "confirmed"
                        ? "Reference"
                        : "Hold reference"}
                      :{" "}
                      <span className="font-mono font-semibold">
                        {createdBooking.bookingCode}
                      </span>{" "}
                      for {createdBooking.attendeeName} (
                      {createdBooking.quantity} ticket
                      {createdBooking.quantity > 1 ? "s" : ""}).
                      {createdBooking.status !== "confirmed"
                        ? " No ticket has been issued yet."
                        : ""}
                    </p>
                  </div>
                </div>
              )}

              <p className="flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
                <ShieldCheck className="size-3.5 shrink-0" />
                <span>
                  {event.ticketPrice === 0
                    ? "Instant digital pass · Secure seat reservation"
                    : "Seats held for 7 minutes · Digital pass issued only after payment"}
                </span>
              </p>
            </form>
          )}
        </CardContent>
      </Card>
    </aside>
  );
}

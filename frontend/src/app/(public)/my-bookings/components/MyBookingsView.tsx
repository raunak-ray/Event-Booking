"use client";

import axios from "axios";
import { Loader2, RefreshCw, Ticket } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { sileo } from "sileo";
import type { ApiErrorResponse } from "@/api/auth.api";
import type { BookingItem } from "@/api/bookings.api";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useCancelBooking } from "../hooks/useCancelBooking";
import { useMyBookings } from "../hooks/useMyBookings";
import {
  BookingTicketCard,
  BookingTicketCardSkeleton,
} from "./BookingTicketCard";
import { CancelBookingDialog } from "./CancelBookingDialog";
import { TicketQrDialog } from "./TicketQrDialog";

type BookingTab = "upcoming" | "past" | "cancelled";

const TAB_FILTERS: Record<
  BookingTab,
  { status: "confirmed" | "cancelled"; timeframe: "upcoming" | "past" | "all" }
> = {
  upcoming: { status: "confirmed", timeframe: "upcoming" },
  past: { status: "confirmed", timeframe: "past" },
  cancelled: { status: "cancelled", timeframe: "all" },
};

const EMPTY_MESSAGES: Record<
  BookingTab,
  { title: string; description: string }
> = {
  upcoming: {
    title: "No upcoming bookings",
    description:
      "You do not have any upcoming event passes yet. Browse events to book tickets.",
  },
  past: {
    title: "No completed bookings",
    description: "Events you have previously attended will appear here.",
  },
  cancelled: {
    title: "No cancelled bookings",
    description: "Any bookings you cancel will appear in this list.",
  },
};

function getErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    return error.response?.data?.message || fallback;
  }
  return fallback;
}

export function MyBookingsView() {
  const [activeTab, setActiveTab] = useState<BookingTab>("upcoming");
  const [qrBooking, setQrBooking] = useState<BookingItem | null>(null);
  const [cancelTarget, setCancelTarget] = useState<BookingItem | null>(null);

  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const filter = TAB_FILTERS[activeTab];
  const {
    data,
    isPending,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    isError,
    error,
    refetch,
  } = useMyBookings(filter);

  const cancelMutation = useCancelBooking();

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !hasNextPage) return;

    const scrollRoot = sentinel.closest("main");
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry?.isIntersecting && hasNextPage && !isFetchingNextPage) {
          void fetchNextPage();
        }
      },
      {
        root: scrollRoot,
        rootMargin: "200px 0px",
      },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const bookingsList = useMemo(
    () => data?.pages.flatMap((page) => page.bookings) ?? [],
    [data?.pages],
  );

  const totalCount = data?.pages[0]?.pagination.total;

  function handleConfirmCancel() {
    if (!cancelTarget) return;

    cancelMutation.mutate(cancelTarget.id, {
      onSuccess: (res) => {
        sileo.success({
          title: res.message || "Booking cancelled successfully",
          description: `${cancelTarget.bookingCode} has been cancelled and ${cancelTarget.quantity} seat${cancelTarget.quantity > 1 ? "s" : ""} restored.`,
        });
        if (qrBooking?.id === cancelTarget.id) {
          setQrBooking(null);
        }
        setCancelTarget(null);
      },
      onError: (err) => {
        sileo.error({
          title: getErrorMessage(
            err,
            "Failed to cancel booking. Please try again.",
          ),
        });
      },
    });
  }

  return (
    <div className="flex-1 bg-panel dark:bg-background">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">
              My Bookings
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              View your passes, open QR codes for venue entry, or manage
              upcoming bookings.
            </p>
          </div>

          {typeof totalCount === "number" && !isPending && !isError && (
            <p className="text-sm text-muted-foreground tabular-nums">
              Showing {bookingsList.length} of {totalCount} bookings
            </p>
          )}
        </div>

        <Tabs
          value={activeTab}
          onValueChange={(value) => setActiveTab(value as BookingTab)}
        >
          <TabsList variant="line" className="w-full justify-start border-b">
            <TabsTrigger value="upcoming" className="px-3 py-2">
              Upcoming
            </TabsTrigger>
            <TabsTrigger value="past" className="px-3 py-2">
              Completed
            </TabsTrigger>
            <TabsTrigger value="cancelled" className="px-3 py-2">
              Cancelled
            </TabsTrigger>
          </TabsList>
        </Tabs>

        {isPending ? (
          <MyBookingsGridSkeleton />
        ) : isError ? (
          <Card>
            <CardContent className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-sm font-medium text-destructive">
                  Could not load your bookings
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {getErrorMessage(error, "Failed to load your bookings.")}
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => refetch()}
              >
                <RefreshCw className="size-3.5" />
                <span>Retry</span>
              </Button>
            </CardContent>
          </Card>
        ) : bookingsList.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center gap-3 py-14 text-center">
              <Ticket className="size-10 text-muted-foreground/60" />
              <div>
                <h2 className="text-base font-semibold text-foreground">
                  {EMPTY_MESSAGES[activeTab].title}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {EMPTY_MESSAGES[activeTab].description}
                </p>
              </div>
              <Link
                href="/"
                className={buttonVariants({ variant: "default", size: "sm" })}
              >
                Browse events
              </Link>
            </CardContent>
          </Card>
        ) : (
          <section className="flex flex-col gap-6">
            <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-2">
              {bookingsList.map((booking) => (
                <BookingTicketCard
                  key={booking.id}
                  booking={booking}
                  onShowQr={(item) => setQrBooking(item)}
                  onRequestCancel={(item) => setCancelTarget(item)}
                />
              ))}
            </div>

            {isFetchingNextPage && (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                {Array.from({ length: 2 }).map((_, idx) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: Static skeleton placeholders while fetching next page
                  <BookingTicketCardSkeleton key={idx} />
                ))}
              </div>
            )}

            <div
              ref={sentinelRef}
              aria-hidden="true"
              className="flex items-center justify-center py-4"
            >
              {isFetchingNextPage ? (
                <span className="inline-flex items-center gap-2 text-xs text-muted-foreground">
                  <Loader2 className="size-3.5 animate-spin" />
                  Loading more bookings...
                </span>
              ) : hasNextPage ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => fetchNextPage()}
                >
                  Load more bookings
                </Button>
              ) : (
                <p className="text-xs text-muted-foreground">
                  Showing all {bookingsList.length} {activeTab} bookings
                </p>
              )}
            </div>
          </section>
        )}

        <TicketQrDialog
          booking={qrBooking}
          open={Boolean(qrBooking)}
          onOpenChange={(open) => {
            if (!open) setQrBooking(null);
          }}
          onRequestCancel={(item) => setCancelTarget(item)}
          isCancelling={cancelMutation.isPending}
        />

        <CancelBookingDialog
          booking={cancelTarget}
          open={Boolean(cancelTarget)}
          onOpenChange={(open) => {
            if (!open && !cancelMutation.isPending) {
              setCancelTarget(null);
            }
          }}
          onConfirm={handleConfirmCancel}
          isPending={cancelMutation.isPending}
        />
      </div>
    </div>
  );
}

export function MyBookingsGridSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {Array.from({ length: 4 }).map((_, idx) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: Static loading placeholders
        <BookingTicketCardSkeleton key={idx} />
      ))}
    </div>
  );
}

"use client";

import { useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { Clock, Loader2, RefreshCw, Ticket } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { sileo } from "sileo";
import type { ApiErrorResponse } from "@/api/auth.api";
import type { BookingFilterStatus, BookingItem } from "@/api/bookings.api";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { queryKeys } from "@/lib/query-keys";
import { useCancelBooking } from "../hooks/useCancelBooking";
import { useMyBookings } from "../hooks/useMyBookings";
import {
  BookingTicketCard,
  BookingTicketCardSkeleton,
} from "./BookingTicketCard";
import { CancelBookingDialog } from "./CancelBookingDialog";
import { TicketQrDialog } from "./TicketQrDialog";

const BOOKING_TABS = [
  "upcoming",
  "pending",
  "past",
  "cancelled",
  "expired",
] as const;

type BookingTab = (typeof BOOKING_TABS)[number];

const TAB_FILTERS: Record<
  BookingTab,
  {
    status: BookingFilterStatus;
    timeframe: "upcoming" | "past" | "all";
  }
> = {
  upcoming: { status: "confirmed", timeframe: "upcoming" },
  pending: { status: "payment_pending", timeframe: "all" },
  past: { status: "confirmed", timeframe: "past" },
  cancelled: { status: "cancelled", timeframe: "all" },
  expired: { status: "expired", timeframe: "all" },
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
  pending: {
    title: "No tickets on hold",
    description:
      "Tickets waiting for payment appear here with a 7-minute expiry timer. Expired holds are released automatically and never issue a ticket.",
  },
  past: {
    title: "No completed bookings",
    description: "Events you have previously attended will appear here.",
  },
  cancelled: {
    title: "No cancelled bookings",
    description: "Any bookings you cancel will appear in this list.",
  },
  expired: {
    title: "No expired holds",
    description:
      "Unpaid holds that ran out of time appear here. No ticket was issued and the seats were released.",
  },
};

const TAB_ITEM_LABELS: Record<BookingTab, string> = {
  upcoming: "upcoming bookings",
  pending: "active holds",
  past: "completed bookings",
  cancelled: "cancelled bookings",
  expired: "expired holds",
};

function isBookingTab(value: string | null): value is BookingTab {
  return BOOKING_TABS.some((tab) => tab === value);
}

function getErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    return error.response?.data?.message || fallback;
  }
  return fallback;
}

export function MyBookingsView() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const requestedTab = searchParams.get("tab");
  const [activeTab, setActiveTab] = useState<BookingTab>(() =>
    isBookingTab(requestedTab) ? requestedTab : "upcoming",
  );
  const [qrBooking, setQrBooking] = useState<BookingItem | null>(null);
  const [cancelTarget, setCancelTarget] = useState<BookingItem | null>(null);

  useEffect(() => {
    setActiveTab(isBookingTab(requestedTab) ? requestedTab : "upcoming");
  }, [requestedTab]);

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

  const handleHoldExpired = useCallback(
    (booking: BookingItem) => {
      const seatLabel = booking.quantity === 1 ? "seat is" : "seats are";
      sileo.warning({
        title: "Hold expired",
        description: `${booking.bookingCode} ran out of time. ${booking.quantity} ${seatLabel} being released and no ticket will be issued.`,
      });

      void queryClient.invalidateQueries({
        queryKey: queryKeys.myBookings.all,
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.publicEvents.all,
        refetchType: "none",
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.admin.bookings.all,
        refetchType: "none",
      });
    },
    [queryClient],
  );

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

  function handleTabChange(value: BookingTab) {
    if (!isBookingTab(value)) return;

    setActiveTab(value);
    const nextParams = new URLSearchParams(searchParams.toString());
    if (value === "upcoming") {
      nextParams.delete("tab");
    } else {
      nextParams.set("tab", value);
    }

    const query = nextParams.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
    });
  }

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
              View your passes, open QR codes for confirmed tickets, or manage
              bookings on hold.
            </p>
          </div>

          {typeof totalCount === "number" && !isPending && !isError && (
            <p className="text-sm text-muted-foreground tabular-nums">
              Showing {bookingsList.length} of {totalCount}{" "}
              {TAB_ITEM_LABELS[activeTab]}
            </p>
          )}
        </div>

        <Tabs
          value={activeTab}
          onValueChange={(value) => handleTabChange(value as BookingTab)}
        >
          <TabsList
            variant="line"
            className="w-full max-w-full justify-start overflow-x-auto border-b"
          >
            <TabsTrigger value="upcoming" className="shrink-0 px-3 py-2">
              Upcoming
            </TabsTrigger>
            <TabsTrigger value="pending" className="shrink-0 px-3 py-2">
              On hold
            </TabsTrigger>
            <TabsTrigger value="past" className="shrink-0 px-3 py-2">
              Completed
            </TabsTrigger>
            <TabsTrigger value="cancelled" className="shrink-0 px-3 py-2">
              Cancelled
            </TabsTrigger>
            <TabsTrigger value="expired" className="shrink-0 px-3 py-2">
              Expired
            </TabsTrigger>
          </TabsList>
        </Tabs>

        {activeTab === "pending" && bookingsList.length > 0 && (
          <div className="flex items-start gap-2.5 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-900 dark:text-amber-200">
            <Clock className="mt-0.5 size-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
            <p className="leading-relaxed">
              Seats are held for 7 minutes while payment is pending. A ticket
              and QR pass are issued only after payment is confirmed. If the
              timer ends first, the seats are released and no ticket is issued.
            </p>
          </div>
        )}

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
                <p className="mt-1 max-w-md text-sm text-muted-foreground">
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
                  onHoldExpired={handleHoldExpired}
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
                  Showing all {bookingsList.length} {TAB_ITEM_LABELS[activeTab]}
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

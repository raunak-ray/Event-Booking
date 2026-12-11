"use client";

import { useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { ArrowLeft, RefreshCw } from "lucide-react";
import Link from "next/link";
import type { ApiErrorResponse } from "@/api/auth.api";
import type { EventItem, PaginatedEventsResult } from "@/api/events.api";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useAdminEvents } from "../../hooks/useAdminEvents";
import { DUMMY_EVENT_BOOKINGS } from "./bookings.data";
import {
  EventBookingsTable,
  EventBookingsTableSkeleton,
} from "./EventBookingsTable";
import { EventSummaryCard, EventSummaryCardSkeleton } from "./EventSummaryCard";

function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    return error.response?.data?.message || "Failed to load event details.";
  }
  return "Failed to load event details.";
}

function findCachedEvent(
  queryClient: ReturnType<typeof useQueryClient>,
  eventCode: string,
): EventItem | undefined {
  const cachedQueries = queryClient.getQueriesData<PaginatedEventsResult>({
    queryKey: ["admin", "events", "list"],
  });

  for (const [, result] of cachedQueries) {
    const match = result?.events.find(
      (item) => item.eventCode.toLowerCase() === eventCode.toLowerCase(),
    );
    if (match) return match;
  }

  return undefined;
}

export function EventBookingsDetailSection({
  eventCode,
}: {
  eventCode: string;
}) {
  const queryClient = useQueryClient();
  const cachedEvent = findCachedEvent(queryClient, eventCode);

  const { data, isPending, isError, error, refetch, isFetching } =
    useAdminEvents({
      page: 1,
      limit: 10,
      search: eventCode,
    });

  const event =
    cachedEvent ??
    data?.events.find(
      (item) => item.eventCode.toLowerCase() === eventCode.toLowerCase(),
    );

  if (!event && isPending) {
    return <EventBookingsDetailSkeleton />;
  }

  if (isError && !event) {
    return (
      <div className="flex flex-col gap-6">
        <div>
          <Link
            href="/admin/events"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            <ArrowLeft className="size-3.5" />
            <span>All Events</span>
          </Link>
        </div>

        <Card>
          <CardContent className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-medium text-destructive">
                Could not load event bookings
              </p>
              <p className="text-xs text-muted-foreground">
                {getErrorMessage(error)}
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              disabled={isFetching}
            >
              <RefreshCw className="size-3.5" />
              <span>Retry</span>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="flex flex-col gap-6">
        <div>
          <Link
            href="/admin/events"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            <ArrowLeft className="size-3.5" />
            <span>All Events</span>
          </Link>
        </div>

        <Card>
          <CardContent className="py-10 text-center text-sm text-muted-foreground">
            Event <span className="font-mono">{eventCode}</span> was not found.
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <Link
          href="/admin/events"
          className={cn(
            buttonVariants({ variant: "outline", size: "sm" }),
            "shrink-0",
          )}
        >
          <ArrowLeft className="size-3.5" />
          <span>All Events</span>
        </Link>
        <h1 className="truncate text-lg font-semibold tracking-tight">
          {event.name}
        </h1>
      </div>

      <EventSummaryCard event={event} />
      <EventBookingsTable data={DUMMY_EVENT_BOOKINGS} />
    </div>
  );
}

export function EventBookingsDetailSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <Skeleton className="h-8 w-24" />
        <Skeleton className="h-6 w-56" />
      </div>
      <EventSummaryCardSkeleton />
      <EventBookingsTableSkeleton />
    </div>
  );
}

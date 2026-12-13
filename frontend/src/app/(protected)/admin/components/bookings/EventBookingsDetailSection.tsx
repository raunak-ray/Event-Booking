"use client";

import axios from "axios";
import { ArrowLeft, Pencil, Plus, RefreshCw, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { ApiErrorResponse } from "@/api/auth.api";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { encodeEventCode } from "@/lib/event-id";
import { cn } from "@/lib/utils";
import { useAdminEventByCode } from "../../hooks/useAdminEventByCode";
import { AddSeatsDialog } from "../events/AddSeatsDialog";
import { DeleteEventDialog } from "../events/DeleteEventDialog";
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

export function EventBookingsDetailSection({
  eventCode,
}: {
  eventCode: string;
}) {
  const router = useRouter();
  const [addSeatsOpen, setAddSeatsOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const { event, isPending, isError, error, refetch, isFetching } =
    useAdminEventByCode(eventCode);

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
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3 sm:flex-1">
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
          <h1 className="min-w-0 truncate text-lg font-semibold tracking-tight">
            {event.name}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setAddSeatsOpen(true)}
          >
            <Plus className="size-3.5" />
            <span>Add Seats</span>
          </Button>

          <Link
            href={`/admin/events/${encodeEventCode(event.eventCode)}/edit`}
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "shrink-0",
            )}
          >
            <Pencil className="size-3.5" />
            <span>Edit Event</span>
          </Link>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setDeleteOpen(true)}
            className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
          >
            <Trash2 className="size-3.5" />
            <span>Delete</span>
          </Button>
        </div>
      </div>

      <EventSummaryCard event={event} />
      <EventBookingsTable eventCode={event.eventCode} />

      <AddSeatsDialog
        event={event}
        open={addSeatsOpen}
        onOpenChange={setAddSeatsOpen}
      />

      <DeleteEventDialog
        event={event}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onDeleted={() => router.push("/admin/events")}
      />
    </div>
  );
}

export function EventBookingsDetailSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3 sm:flex-1">
          <Skeleton className="h-8 w-24 shrink-0" />
          <Skeleton className="h-6 w-56 max-w-full" />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Skeleton className="h-8 w-24" />
          <Skeleton className="h-8 w-28" />
          <Skeleton className="h-8 w-20" />
        </div>
      </div>
      <EventSummaryCardSkeleton />
      <EventBookingsTableSkeleton />
    </div>
  );
}

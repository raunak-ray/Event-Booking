"use client";

import axios from "axios";
import { ArrowLeft, CalendarX, RefreshCw } from "lucide-react";
import Link from "next/link";
import type { ApiErrorResponse } from "@/api/auth.api";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { usePublicEventByCode } from "../hooks/usePublicEventByCode";
import { BookingSidebarCard } from "./BookingSidebarCard";
import { EventHeroSection } from "./EventHeroSection";
import { EventInfoCards } from "./EventInfoCards";

function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    return error.response?.data?.message || "Failed to load event details.";
  }
  return "Failed to load event details.";
}

function isNotFoundError(error: unknown): boolean {
  return axios.isAxiosError(error) && error.response?.status === 404;
}

export function EventDetailsView({ eventCode }: { eventCode: string }) {
  const {
    data: event,
    isPending,
    isError,
    error,
    refetch,
    isFetching,
  } = usePublicEventByCode(eventCode);

  if (!event && isPending) {
    return <EventDetailsSkeleton />;
  }

  if (isError && isNotFoundError(error)) {
    return (
      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-8 sm:px-6">
        <div>
          <Link
            href="/"
            className={buttonVariants({ variant: "ghost", size: "sm" })}
          >
            <ArrowLeft className="size-4" />
            <span>Back to Events</span>
          </Link>
        </div>

        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center gap-3 py-14 text-center">
            <CalendarX className="size-10 text-muted-foreground/60" />
            <div>
              <h1 className="text-lg font-semibold text-foreground">
                Event not found
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                The event <span className="font-mono">{eventCode}</span> could
                not be found or may have been removed.
              </p>
            </div>
            <Link
              href="/"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              Browse upcoming events
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isError || !event) {
    return (
      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-8 sm:px-6">
        <div>
          <Link
            href="/"
            className={buttonVariants({ variant: "ghost", size: "sm" })}
          >
            <ArrowLeft className="size-4" />
            <span>Back to Events</span>
          </Link>
        </div>

        <Card>
          <CardContent className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-medium text-destructive">
                Could not load event details
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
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

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-8 sm:px-6">
      <div>
        <Link
          href="/"
          className={buttonVariants({ variant: "ghost", size: "sm" })}
        >
          <ArrowLeft className="size-4" />
          <span>Back to Events</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        <div className="flex flex-col gap-6 lg:col-span-7 xl:col-span-8">
          <EventHeroSection event={event} />
          <EventInfoCards event={event} />
        </div>

        <BookingSidebarCard event={event} />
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

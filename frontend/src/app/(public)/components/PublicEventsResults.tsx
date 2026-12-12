import axios from "axios";
import { CalendarX, Loader2, RefreshCw } from "lucide-react";
import type { RefObject } from "react";
import type { ApiErrorResponse } from "@/api/auth.api";
import type { EventItem } from "@/api/events.api";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  PublicEventCard,
  PublicEventCardSkeleton,
  PublicEventsGridSkeleton,
} from "./PublicEventCard";

const DEFAULT_ERROR_MESSAGE = "Failed to load upcoming events.";

function getErrorMessage(error: unknown): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return DEFAULT_ERROR_MESSAGE;
  }

  return error.response?.data?.message || DEFAULT_ERROR_MESSAGE;
}

type PublicEventsResultsProps = {
  events: EventItem[];
  isPending: boolean;
  isError: boolean;
  error: unknown;
  isFetchingNextPage: boolean;
  hasNextPage: boolean;
  hasActiveFilters: boolean;
  sentinelRef: RefObject<HTMLDivElement | null>;
  onRetry: () => void;
  onResetFilters: () => void;
  onLoadMore: () => void;
};

export function PublicEventsResults({
  events,
  isPending,
  isError,
  error,
  isFetchingNextPage,
  hasNextPage,
  hasActiveFilters,
  sentinelRef,
  onRetry,
  onResetFilters,
  onLoadMore,
}: PublicEventsResultsProps) {
  if (isPending) {
    return <PublicEventsGridSkeleton />;
  }

  if (isError) {
    return <PublicEventsErrorState error={error} onRetry={onRetry} />;
  }

  if (events.length === 0) {
    return (
      <PublicEventsEmptyState
        hasActiveFilters={hasActiveFilters}
        onResetFilters={onResetFilters}
      />
    );
  }

  return (
    <PublicEventsList
      events={events}
      isFetchingNextPage={isFetchingNextPage}
      hasNextPage={hasNextPage}
      sentinelRef={sentinelRef}
      onLoadMore={onLoadMore}
    />
  );
}

function PublicEventsErrorState({
  error,
  onRetry,
}: {
  error: unknown;
  onRetry: () => void;
}) {
  return (
    <Card>
      <CardContent className="flex flex-col items-start justify-between gap-4 py-2 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-destructive">
            Could not load upcoming events
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {getErrorMessage(error)}
          </p>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={onRetry}>
          <RefreshCw className="size-3.5" />
          <span>Retry</span>
        </Button>
      </CardContent>
    </Card>
  );
}

function PublicEventsEmptyState({
  hasActiveFilters,
  onResetFilters,
}: {
  hasActiveFilters: boolean;
  onResetFilters: () => void;
}) {
  const description = hasActiveFilters
    ? "No upcoming events match your search or selected category."
    : "There are no upcoming events scheduled right now.";

  return (
    <Card className="border border-dashed border-border ring-0">
      <CardContent className="flex flex-col items-center justify-center gap-3 py-14 text-center">
        <CalendarX className="size-10 text-muted-foreground/60" />
        <div>
          <h2 className="text-base font-semibold text-foreground">
            No matching events
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        </div>
        {hasActiveFilters && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onResetFilters}
          >
            Reset filters
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

function PublicEventsList({
  events,
  isFetchingNextPage,
  hasNextPage,
  sentinelRef,
  onLoadMore,
}: {
  events: EventItem[];
  isFetchingNextPage: boolean;
  hasNextPage: boolean;
  sentinelRef: RefObject<HTMLDivElement | null>;
  onLoadMore: () => void;
}) {
  return (
    <section className="flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {events.map((event) => (
          <PublicEventCard key={event.id} event={event} />
        ))}
      </div>

      {isFetchingNextPage && <PublicEventsNextPageSkeleton />}

      <div ref={sentinelRef} className="flex items-center justify-center py-4">
        <PublicEventsLoadMore
          isFetchingNextPage={isFetchingNextPage}
          hasNextPage={hasNextPage}
          loadedCount={events.length}
          onLoadMore={onLoadMore}
        />
      </div>
    </section>
  );
}

function PublicEventsNextPageSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 3 }).map((_, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: Static skeleton placeholders while loading the next page
        <PublicEventCardSkeleton key={index} />
      ))}
    </div>
  );
}

function PublicEventsLoadMore({
  isFetchingNextPage,
  hasNextPage,
  loadedCount,
  onLoadMore,
}: {
  isFetchingNextPage: boolean;
  hasNextPage: boolean;
  loadedCount: number;
  onLoadMore: () => void;
}) {
  if (isFetchingNextPage) {
    return (
      <span className="inline-flex items-center gap-2 text-xs text-muted-foreground">
        <Loader2 className="size-3.5 animate-spin" />
        Loading more events...
      </span>
    );
  }

  if (hasNextPage) {
    return (
      <Button type="button" variant="outline" size="sm" onClick={onLoadMore}>
        Load more events
      </Button>
    );
  }

  return (
    <p className="text-xs text-muted-foreground">
      Showing all {loadedCount} upcoming events
    </p>
  );
}

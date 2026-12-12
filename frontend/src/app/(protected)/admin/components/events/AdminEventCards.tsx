"use client";

import axios from "axios";
import { RefreshCw, Search, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { ApiErrorResponse } from "@/api/auth.api";
import type { EventItem } from "@/api/events.api";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { DataTablePagination } from "@/components/ui/data-table";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useAdminEvents } from "../../hooks/useAdminEvents";
import { AddSeatsDialog } from "./AddSeatsDialog";
import { DeleteEventDialog } from "./DeleteEventDialog";
import { EventCard, EventCardSkeleton } from "./EventCard";

const PAGE_SIZE = 9;

function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    return error.response?.data?.message || "Failed to load events.";
  }
  return "Failed to load events.";
}

export function AdminEventCards() {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [seatsTarget, setSeatsTarget] = useState<EventItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<EventItem | null>(null);
  const lastSearchRef = useRef("");

  useEffect(() => {
    const timer = setTimeout(() => {
      const normalized = searchInput.trim();
      if (normalized !== lastSearchRef.current) {
        lastSearchRef.current = normalized;
        setDebouncedSearch(normalized);
        setPage(1);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchInput]);

  const { data, isPending, isFetching, isError, error, refetch } =
    useAdminEvents({
      page,
      limit: PAGE_SIZE,
      search: debouncedSearch,
      category,
    });

  const categoryOptions = useMemo(() => {
    const categories = data?.categories ?? [];
    return [
      { label: "All Categories", value: "all" },
      ...categories.map((item) => ({ label: item, value: item })),
    ];
  }, [data?.categories]);

  const selectedLabel =
    categoryOptions.find((option) => option.value === category)?.label ??
    "All Categories";

  if (isPending) {
    return <AdminEventCardsSkeleton />;
  }

  if (isError) {
    return (
      <Card>
        <CardContent className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium text-destructive">
              Could not load events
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
    );
  }

  const eventsList = data?.events ?? [];
  const totalCount = data?.pagination.total ?? 0;
  const totalPages = Math.max(data?.pagination.totalPages ?? 1, 1);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative w-full flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by name, code, or venue..."
            aria-label="Search events"
            className="pl-9 pr-8"
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => setSearchInput("")}
              aria-label="Clear search"
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-sm p-0.5 text-muted-foreground transition-colors hover:text-foreground"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>

        <Select
          value={category}
          onValueChange={(nextValue) => {
            if (nextValue === null) return;
            setCategory(nextValue);
            setPage(1);
          }}
        >
          <SelectTrigger
            aria-label="Filter by category"
            className="w-full shrink-0 capitalize sm:w-48"
          >
            <SelectValue placeholder="All Categories">
              {selectedLabel}
            </SelectValue>
          </SelectTrigger>
          <SelectContent align="end">
            {categoryOptions.map((option) => (
              <SelectItem
                key={option.value}
                value={option.value}
                className="capitalize"
              >
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {eventsList.length > 0 ? (
        <div
          className={cn(
            "grid grid-cols-1 gap-6 transition-opacity md:grid-cols-2 xl:grid-cols-3",
            isFetching && "opacity-70",
          )}
        >
          {eventsList.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              onAddSeats={(item) => setSeatsTarget(item)}
              onDelete={(item) => setDeleteTarget(item)}
            />
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            No events match your filters.
          </CardContent>
        </Card>
      )}

      {totalCount > 0 && (
        <div className="overflow-hidden rounded-lg border border-border bg-card">
          <DataTablePagination
            pageIndex={page - 1}
            pageSize={PAGE_SIZE}
            totalCount={totalCount}
            pageCount={totalPages}
            canPreviousPage={page > 1}
            canNextPage={page < totalPages}
            onPreviousPage={() => setPage((p) => Math.max(1, p - 1))}
            onNextPage={() => setPage((p) => Math.min(totalPages, p + 1))}
            onPageIndexChange={(idx) => setPage(idx + 1)}
            itemLabel="events"
          />
        </div>
      )}

      <AddSeatsDialog
        event={seatsTarget}
        open={seatsTarget !== null}
        onOpenChange={(open) => {
          if (!open) setSeatsTarget(null);
        }}
      />

      <DeleteEventDialog
        event={deleteTarget}
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      />
    </div>
  );
}

export function AdminEventCardsSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <Skeleton className="h-8 w-full flex-1" />
        <Skeleton className="h-8 w-full shrink-0 sm:w-48" />
      </div>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: PAGE_SIZE }).map((_, index) => (
          <EventCardSkeleton key={`event-card-skeleton-${index + 1}`} />
        ))}
      </div>
    </div>
  );
}

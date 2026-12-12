"use client";

import axios from "axios";
import { Pencil, Plus, RefreshCw, Trash2 } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { ApiErrorResponse } from "@/api/auth.api";
import type { EventItem } from "@/api/events.api";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  createDataTableColumnHelper,
  DataTable,
  type DataTableFilterOption,
  DataTableSkeleton,
} from "@/components/ui/data-table";
import { encodeEventCode } from "@/lib/event-id";
import { useAdminEvents } from "../../hooks/useAdminEvents";
import { AddSeatsDialog } from "./AddSeatsDialog";
import { DeleteEventDialog } from "./DeleteEventDialog";

const PAGE_SIZE = 10;

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
});

const dateTimeFormatter = new Intl.DateTimeFormat("en-IN", {
  month: "short",
  day: "numeric",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

const columnHelper = createDataTableColumnHelper<EventItem>();

function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    return error.response?.data?.message || "Failed to load events.";
  }
  return "Failed to load events.";
}

export function AdminEventsTable() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string>("all");
  const [seatsTarget, setSeatsTarget] = useState<EventItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<EventItem | null>(null);

  const { data, isPending, isFetching, isError, error, refetch } =
    useAdminEvents({
      page,
      limit: PAGE_SIZE,
      search,
      category,
    });

  const columns = useMemo(
    () =>
      columnHelper.columns([
        columnHelper.accessor("eventCode", {
          header: "Code",
          cell: (info) => (
            <Link
              href={`/admin/events/${encodeEventCode(info.row.original.eventCode)}`}
              className="inline-flex rounded bg-muted px-2 py-0.5 font-mono text-xs text-primary underline-offset-4 hover:bg-muted/80 hover:underline"
            >
              {info.getValue()}
            </Link>
          ),
        }),
        columnHelper.accessor("name", {
          header: "Event",
          cell: (info) => (
            <Link
              href={`/admin/events/${encodeEventCode(info.row.original.eventCode)}`}
              className="font-medium text-foreground underline-offset-4 hover:underline"
            >
              {info.getValue()}
            </Link>
          ),
        }),
        columnHelper.accessor("venue", {
          header: "Venue",
          cell: (info) => (
            <span className="text-muted-foreground">{info.getValue()}</span>
          ),
        }),
        columnHelper.accessor("category", {
          header: "Category",
          cell: (info) => (
            <Badge variant="secondary" className="capitalize">
              {info.getValue()}
            </Badge>
          ),
        }),
        columnHelper.accessor("dateTime", {
          header: "Date & Time",
          cell: (info) => (
            <span className="text-muted-foreground tabular-nums">
              {dateTimeFormatter.format(new Date(info.getValue()))}
            </span>
          ),
        }),
        columnHelper.accessor("ticketPrice", {
          header: "Price",
          cell: (info) => (
            <span className="font-medium tabular-nums text-success">
              {currencyFormatter.format(info.getValue())}
            </span>
          ),
        }),
        columnHelper.accessor("seatsAvailable", {
          header: "Seats",
          cell: (info) => {
            const { seatsAvailable, totalSeats } = info.row.original;
            return (
              <span className="text-muted-foreground tabular-nums">
                <span className="font-medium text-foreground">
                  {seatsAvailable}
                </span>
                {" / "}
                {totalSeats}
              </span>
            );
          },
        }),
        columnHelper.display({
          id: "status",
          header: "Status",
          cell: (info) => {
            const event = info.row.original;
            const isPast = new Date(event.dateTime).getTime() <= Date.now();
            const isSoldOut = event.seatsAvailable <= 0;

            if (isPast) {
              return <Badge variant="outline">Completed</Badge>;
            }
            if (isSoldOut) {
              return <Badge variant="destructive">Sold Out</Badge>;
            }
            return <Badge variant="secondary">Upcoming</Badge>;
          },
        }),
        columnHelper.display({
          id: "actions",
          header: "Actions",
          cell: (info) => {
            const event = info.row.original;
            return (
              <div className="flex items-center gap-1.5">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setSeatsTarget(event)}
                >
                  <Plus className="size-3.5" />
                  <span>Seats</span>
                </Button>
                <Link
                  href={`/admin/events/${encodeEventCode(event.eventCode)}/edit`}
                  className={buttonVariants({ variant: "outline", size: "sm" })}
                >
                  <Pencil className="size-3.5" />
                  <span>Edit</span>
                </Link>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Delete ${event.name}`}
                  onClick={() => setDeleteTarget(event)}
                  className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
            );
          },
        }),
      ]),
    [],
  );

  const categoryOptions = useMemo<DataTableFilterOption[]>(() => {
    const categories = data?.categories ?? [];
    return [
      { label: "All Categories", value: "all" },
      ...categories.map((item) => ({ label: item, value: item })),
    ];
  }, [data?.categories]);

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

  return (
    <>
      <DataTable
        columns={columns}
        data={data?.events ?? []}
        pageSize={PAGE_SIZE}
        manualPagination
        pageIndex={page - 1}
        pageCount={data?.pagination.totalPages ?? 0}
        rowCount={data?.pagination.total ?? 0}
        onPageChange={(nextPageIndex) => setPage(nextPageIndex + 1)}
        onSearchChange={(nextSearch) => {
          setSearch(nextSearch);
          setPage(1);
        }}
        showFilter
        filterOptions={categoryOptions}
        filterValue={category}
        filterDefaultValue="all"
        filterPlaceholder="All Categories"
        onFilterChange={(nextCategory) => {
          setCategory(nextCategory);
          setPage(1);
        }}
        itemLabel="events"
        searchPlaceholder="Search by name, code, or venue..."
        emptyMessage="No events match your filters."
        isLoading={isPending}
        isFetching={isFetching && !isPending}
        skeletonRows={PAGE_SIZE}
      />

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
    </>
  );
}

export function AdminEventsTableSkeleton() {
  return <DataTableSkeleton columns={9} rows={PAGE_SIZE} showFilter />;
}

"use client";

import axios from "axios";
import { RefreshCw } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { ApiErrorResponse } from "@/api/auth.api";
import type { AdminBookingItem, BookingStatus } from "@/api/bookings.api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  createDataTableColumnHelper,
  DataTable,
  type DataTableFilterOption,
  DataTableSkeleton,
} from "@/components/ui/data-table";
import { formatBookingAmount } from "@/lib/booking-format";
import { encodeEventCode } from "@/lib/event-id";
import { useAdminBookings } from "../../hooks/useAdminBookings";
import { AdminBookingDetailDialog } from "../bookings/AdminBookingDetailDialog";

const PAGE_SIZE = 6;

const STATUS_OPTIONS: DataTableFilterOption[] = [
  { label: "All statuses", value: "all" },
  { label: "Confirmed", value: "confirmed" },
  { label: "Cancelled", value: "cancelled" },
];

const columnHelper = createDataTableColumnHelper<AdminBookingItem>();

function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    return error.response?.data?.message || "Failed to load recent bookings.";
  }
  return "Failed to load recent bookings.";
}

export function RecentBookingsTable() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<BookingStatus | "all">("all");
  const [selectedBookingId, setSelectedBookingId] = useState<number | null>(
    null,
  );

  const { data, isPending, isFetching, isError, error, refetch } =
    useAdminBookings({
      page,
      limit: PAGE_SIZE,
      search,
      status,
    });

  const columns = useMemo(
    () =>
      columnHelper.columns([
        columnHelper.accessor("bookingCode", {
          header: "Booking ID",
          cell: (info) => (
            <button
              type="button"
              onClick={() => setSelectedBookingId(info.row.original.id)}
              className="inline-flex cursor-pointer rounded bg-muted px-2 py-0.5 font-mono text-xs text-primary underline-offset-4 hover:bg-muted/80 hover:underline"
            >
              {info.getValue()}
            </button>
          ),
        }),
        columnHelper.accessor("attendeeName", {
          header: "Customer",
          cell: (info) => (
            <div className="min-w-0">
              <span className="block font-medium text-foreground">
                {info.getValue()}
              </span>
              <span className="block text-xs text-muted-foreground">
                {info.row.original.user.email}
              </span>
            </div>
          ),
        }),
        columnHelper.display({
          id: "event",
          header: "Event",
          cell: (info) => {
            const event = info.row.original.event;
            return (
              <Link
                href={`/admin/events/${encodeEventCode(event.eventCode)}`}
                className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
              >
                {event.name}
              </Link>
            );
          },
        }),
        columnHelper.accessor("quantity", {
          header: "Tickets",
          cell: (info) => (
            <span className="tabular-nums">{info.getValue()}</span>
          ),
        }),
        columnHelper.accessor("totalPrice", {
          header: "Total",
          cell: (info) => (
            <span className="font-medium tabular-nums">
              {formatBookingAmount(info.getValue())}
            </span>
          ),
        }),
        columnHelper.accessor("status", {
          header: "Status",
          cell: (info) => {
            const value = info.getValue();
            return (
              <Badge
                variant={value === "confirmed" ? "secondary" : "destructive"}
                className="capitalize"
              >
                {value}
              </Badge>
            );
          },
        }),
      ]),
    [],
  );

  if (isError) {
    return (
      <Card>
        <CardContent className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium text-destructive">
              Could not load recent bookings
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
        data={data?.bookings ?? []}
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
        filterOptions={STATUS_OPTIONS}
        filterValue={status}
        filterDefaultValue="all"
        filterPlaceholder="All statuses"
        onFilterChange={(nextStatus) => {
          setStatus(nextStatus as BookingStatus | "all");
          setPage(1);
        }}
        itemLabel="bookings"
        searchPlaceholder="Search booking ID, customer, or event..."
        emptyMessage="No bookings found yet."
        isLoading={isPending}
        isFetching={isFetching && !isPending}
        skeletonRows={PAGE_SIZE}
      />

      <AdminBookingDetailDialog
        bookingId={selectedBookingId}
        open={selectedBookingId !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedBookingId(null);
        }}
      />
    </>
  );
}

export function RecentBookingsTableSkeleton() {
  return <DataTableSkeleton columns={6} rows={PAGE_SIZE} showFilter />;
}

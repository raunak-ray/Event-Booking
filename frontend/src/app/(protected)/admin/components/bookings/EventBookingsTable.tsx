"use client";

import { Badge } from "@/components/ui/badge";
import {
  createDataTableColumnHelper,
  DataTable,
  DataTableColumnHeader,
  type DataTableFilterOption,
  DataTableSkeleton,
} from "@/components/ui/data-table";
import type { EventBookingItem, EventBookingStatus } from "./bookings.data";

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
});

const STATUS_FILTER_OPTIONS: DataTableFilterOption[] = [
  { label: "All statuses", value: "all" },
  { label: "Confirmed", value: "Confirmed" },
  { label: "Attended", value: "Attended" },
  { label: "Cancelled", value: "Cancelled" },
];

const STATUS_BADGE_VARIANT: Record<
  EventBookingStatus,
  "secondary" | "outline" | "destructive"
> = {
  Confirmed: "secondary",
  Attended: "outline",
  Cancelled: "destructive",
};

const columnHelper = createDataTableColumnHelper<EventBookingItem>();

const columns = columnHelper.columns([
  columnHelper.accessor("bookingId", {
    header: "Booking ID",
    cell: (info) => (
      <span className="font-mono text-xs text-foreground">
        {info.getValue()}
      </span>
    ),
  }),
  columnHelper.accessor("customer", {
    header: ({ column }) => (
      <DataTableColumnHeader
        title="Customer"
        canSort={column.getCanSort()}
        sorted={column.getIsSorted()}
        onToggleSort={() =>
          column.toggleSorting(column.getIsSorted() === "asc")
        }
      />
    ),
    cell: (info) => <span className="font-medium">{info.getValue()}</span>,
  }),
  columnHelper.accessor("email", {
    header: "Email",
    cell: (info) => (
      <span className="text-muted-foreground">{info.getValue()}</span>
    ),
  }),
  columnHelper.accessor("tickets", {
    header: ({ column }) => (
      <DataTableColumnHeader
        title="Tickets"
        canSort={column.getCanSort()}
        sorted={column.getIsSorted()}
        onToggleSort={() =>
          column.toggleSorting(column.getIsSorted() === "asc")
        }
      />
    ),
    cell: (info) => <span className="tabular-nums">{info.getValue()}</span>,
  }),
  columnHelper.accessor("totalPaid", {
    header: ({ column }) => (
      <DataTableColumnHeader
        title="Total Paid"
        canSort={column.getCanSort()}
        sorted={column.getIsSorted()}
        onToggleSort={() =>
          column.toggleSorting(column.getIsSorted() === "asc")
        }
      />
    ),
    cell: (info) => (
      <span className="tabular-nums">
        {currencyFormatter.format(info.getValue())}
      </span>
    ),
  }),
  columnHelper.accessor("bookingDate", {
    header: "Booking Date",
    cell: (info) => (
      <span className="text-muted-foreground">{info.getValue()}</span>
    ),
  }),
  columnHelper.accessor("status", {
    header: "Status",
    filterFn: "equalsString",
    cell: (info) => {
      const status = info.getValue();
      return <Badge variant={STATUS_BADGE_VARIANT[status]}>{status}</Badge>;
    },
  }),
]);

export function EventBookingsTable({ data }: { data: EventBookingItem[] }) {
  return (
    <DataTable
      columns={columns}
      data={data}
      pageSize={5}
      itemLabel="bookings"
      searchPlaceholder="Search attendee name, email, or booking ID..."
      emptyMessage="No matching bookings found."
      showFilter
      filterOptions={STATUS_FILTER_OPTIONS}
      filterDefaultValue="all"
      filterPlaceholder="All statuses"
      filterColumnId="status"
    />
  );
}

export function EventBookingsTableSkeleton() {
  return <DataTableSkeleton columns={columns.length} rows={5} showFilter />;
}

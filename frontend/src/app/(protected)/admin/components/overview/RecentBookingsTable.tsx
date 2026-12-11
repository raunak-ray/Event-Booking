"use client";

import { Badge } from "@/components/ui/badge";
import {
  createDataTableColumnHelper,
  DataTable,
  DataTableColumnHeader,
  DataTableSkeleton,
} from "@/components/ui/data-table";
import type { RecentBooking } from "./overview.data";

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
});

const columnHelper = createDataTableColumnHelper<RecentBooking>();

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
  columnHelper.accessor("event", {
    header: "Event",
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
  columnHelper.accessor("total", {
    header: ({ column }) => (
      <DataTableColumnHeader
        title="Total"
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
  columnHelper.accessor("status", {
    header: "Status",
    cell: (info) => {
      const status = info.getValue();
      return (
        <Badge variant={status === "Confirmed" ? "secondary" : "destructive"}>
          {status}
        </Badge>
      );
    },
  }),
]);

export function RecentBookingsTable({ data }: { data: RecentBooking[] }) {
  return (
    <DataTable
      columns={columns}
      data={data}
      pageSize={4}
      itemLabel="bookings"
      searchPlaceholder="Search booking ID, customer, or event..."
      emptyMessage="No matching bookings found."
    />
  );
}

export function RecentBookingsTableSkeleton() {
  return <DataTableSkeleton columns={columns.length} rows={4} />;
}

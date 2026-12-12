import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import {
  RecentBookingsTable,
  RecentBookingsTableSkeleton,
} from "./RecentBookingsTable";

export function RecentBookingsSection() {
  return (
    <section className="flex flex-col gap-3">
      <div className="flex justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">
            Recent Bookings
          </h2>
          <p className="text-sm text-muted-foreground">
            Latest ticket orders across all active events. Click any booking ID
            to inspect details.
          </p>
        </div>
        <Link
          href="/admin/events"
          className="shrink-0 text-sm font-medium text-primary underline-offset-4 hover:underline"
        >
          Manage events
        </Link>
      </div>

      <RecentBookingsTable />
    </section>
  );
}

export function RecentBookingsSectionSkeleton() {
  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <Skeleton className="h-5 w-36" />
          <Skeleton className="h-4 w-64" />
        </div>
        <Skeleton className="h-4 w-20" />
      </div>

      <RecentBookingsTableSkeleton />
    </section>
  );
}

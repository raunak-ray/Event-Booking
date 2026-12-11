import { Skeleton } from "@/components/ui/skeleton";
import { AdminEventsTable, AdminEventsTableSkeleton } from "./AdminEventsTable";

export function AdminEventsSection() {
  return (
    <section className="flex flex-col gap-4">
      <div>
        <h2 className="text-lg font-semibold tracking-tight">All Events</h2>
        <p className="text-sm text-muted-foreground">
          Browse, search, and manage event schedules, pricing, and capacity.
        </p>
      </div>

      <AdminEventsTable />
    </section>
  );
}

export function AdminEventsSectionSkeleton() {
  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Skeleton className="h-5 w-28" />
        <Skeleton className="h-4 w-72" />
      </div>

      <AdminEventsTableSkeleton />
    </section>
  );
}

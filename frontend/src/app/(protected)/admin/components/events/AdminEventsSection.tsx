import { Skeleton } from "@/components/ui/skeleton";
import { AdminEventCardsSkeleton } from "./AdminEventCards";
import { AdminEventsView } from "./AdminEventsView";

export function AdminEventsSection() {
  return <AdminEventsView />;
}

export function AdminEventsSectionSkeleton() {
  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-col gap-1.5">
          <Skeleton className="h-5 w-28" />
          <Skeleton className="h-4 w-80 max-w-full" />
        </div>
        <Skeleton className="h-9 w-36 rounded-lg" />
      </div>

      <AdminEventCardsSkeleton />
    </section>
  );
}

import { Skeleton } from "@/components/ui/skeleton";
import { PublicEventsGridSkeleton } from "./components/PublicEventCard";

export default function PublicHomeLoading() {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-5">
        <div className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
          <div className="flex flex-col gap-2">
            <Skeleton className="h-10 w-80 max-w-full" />
            <Skeleton className="h-5 w-96 max-w-full" />
          </div>
          <Skeleton className="h-4 w-32" />
        </div>
        <Skeleton className="h-20 w-full rounded-xl" />
      </div>
      <PublicEventsGridSkeleton />
    </div>
  );
}

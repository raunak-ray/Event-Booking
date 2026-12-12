import { Skeleton } from "@/components/ui/skeleton";
import { MyBookingsGridSkeleton } from "./components/MyBookingsView";

export default function MyBookingsLoading() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-9 w-48" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>
      <Skeleton className="h-10 w-64" />
      <MyBookingsGridSkeleton />
    </div>
  );
}

import { KpiCardsSkeleton } from "./components/overview/KpiCards";
import { RecentBookingsSectionSkeleton } from "./components/overview/RecentBookingsSection";

export default function AdminOverviewLoading() {
  return (
    <div className="flex flex-col gap-6">
      <KpiCardsSkeleton />
      <RecentBookingsSectionSkeleton />
    </div>
  );
}

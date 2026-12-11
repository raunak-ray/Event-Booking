import { OverviewKpiCards } from "./components/overview/OverviewKpiCards";
import { RECENT_BOOKINGS } from "./components/overview/overview.data";
import { RecentBookingsSection } from "./components/overview/RecentBookingsSection";

export default function AdminOverviewPage() {
  return (
    <div className="flex flex-col gap-6">
      <OverviewKpiCards />
      <RecentBookingsSection bookings={RECENT_BOOKINGS} />
    </div>
  );
}

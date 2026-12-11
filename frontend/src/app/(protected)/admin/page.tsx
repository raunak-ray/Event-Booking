import { KpiCards } from "./components/overview/KpiCards";
import {
  KPI_METRICS,
  RECENT_BOOKINGS,
} from "./components/overview/overview.data";
import { RecentBookingsSection } from "./components/overview/RecentBookingsSection";

export default function AdminOverviewPage() {
  return (
    <div className="flex flex-col gap-6">
      <KpiCards metrics={KPI_METRICS} />
      <RecentBookingsSection bookings={RECENT_BOOKINGS} />
    </div>
  );
}

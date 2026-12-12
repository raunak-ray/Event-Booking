import { OverviewKpiCards } from "./components/overview/OverviewKpiCards";
import { RecentBookingsSection } from "./components/overview/RecentBookingsSection";

export default function AdminOverviewPage() {
  return (
    <div className="flex flex-col gap-6">
      <OverviewKpiCards />
      <RecentBookingsSection />
    </div>
  );
}

"use client";

import axios from "axios";
import { RefreshCw } from "lucide-react";
import type { ApiErrorResponse } from "@/api/auth.api";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAdminStats } from "../../hooks/useAdminStats";
import { KpiCards, KpiCardsSkeleton } from "./KpiCards";
import type { KpiMetric } from "./overview.data";

const dateFormatter = new Intl.DateTimeFormat("en-IN", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    return error.response?.data?.message || "Failed to load overview stats.";
  }
  return "Failed to load overview stats.";
}

export function OverviewKpiCards() {
  const { data, isPending, isError, error, refetch, isFetching } =
    useAdminStats();

  if (isPending) {
    return <KpiCardsSkeleton />;
  }

  if (isError || !data) {
    return (
      <Card>
        <CardContent className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium text-destructive">
              Could not load admin overview stats
            </p>
            <p className="text-xs text-muted-foreground">
              {getErrorMessage(error)}
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isFetching}
          >
            <RefreshCw className="size-3.5" />
            <span>Retry</span>
          </Button>
        </CardContent>
      </Card>
    );
  }

  const metrics: KpiMetric[] = [
    {
      id: "total-events",
      label: "Total Events",
      value: data.totalEvents.toLocaleString("en-IN"),
      subtitle:
        data.totalCategories === 1
          ? "Across 1 category"
          : `Across ${data.totalCategories} categories`,
      icon: "calendar",
    },
    {
      id: "total-bookings",
      label: "Total Bookings",
      value: data.totalBookings.toLocaleString("en-IN"),
      subtitle:
        data.totalBookings === 0 ? "No bookings yet" : "Confirmed orders",
      icon: "receipt",
      positive: data.totalBookings > 0,
    },
    {
      id: "tickets-sold",
      label: "Total Tickets Sold",
      value: data.totalTicketsSold.toLocaleString("en-IN"),
      subtitle:
        data.totalTicketsSold === 0
          ? "No tickets issued yet"
          : "Across all events",
      icon: "ticket",
      positive: data.totalTicketsSold > 0,
    },
    {
      id: "upcoming-events",
      label: "Upcoming Events",
      value: data.upcomingEvents.toLocaleString("en-IN"),
      subtitle: data.nextEventDate
        ? `Next: ${dateFormatter.format(new Date(data.nextEventDate))}`
        : "No upcoming events",
      icon: "clock",
    },
  ];

  return <KpiCards metrics={metrics} />;
}

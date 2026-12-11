import { CalendarDays, Clock, Receipt, Ticket } from "lucide-react";
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { KpiIconKey, KpiMetric } from "./overview.data";

const KPI_ICONS: Record<KpiIconKey, typeof CalendarDays> = {
  calendar: CalendarDays,
  receipt: Receipt,
  ticket: Ticket,
  clock: Clock,
};

export function KpiCards({ metrics }: { metrics: KpiMetric[] }) {
  return (
    <section
      aria-label="Key metrics"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {metrics.map((metric) => {
        const Icon = KPI_ICONS[metric.icon];

        return (
          <Card key={metric.id} size="sm">
            <CardHeader className="items-center">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                {metric.label}
              </CardTitle>
              <CardAction className="rounded-md bg-muted p-1.5 text-muted-foreground">
                <Icon className="size-4" />
              </CardAction>
            </CardHeader>
            <CardContent className="flex flex-col gap-1">
              <p className="text-2xl font-semibold tracking-tight tabular-nums">
                {metric.value}
              </p>
              <p
                className={cn(
                  "text-xs",
                  metric.positive
                    ? "font-medium text-success"
                    : "text-muted-foreground",
                )}
              >
                {metric.subtitle}
              </p>
            </CardContent>
          </Card>
        );
      })}
    </section>
  );
}

export function KpiCardsSkeleton({ count = 4 }: { count?: number }) {
  return (
    <section
      aria-label="Loading key metrics"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {Array.from({ length: count }).map((_, index) => (
        <Card key={`kpi-skeleton-${index + 1}`} size="sm">
          <CardHeader className="items-center">
            <Skeleton className="h-3.5 w-24" />
            <CardAction>
              <Skeleton className="size-7 rounded-md" />
            </CardAction>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            <Skeleton className="h-7 w-20" />
            <Skeleton className="h-3.5 w-28" />
          </CardContent>
        </Card>
      ))}
    </section>
  );
}

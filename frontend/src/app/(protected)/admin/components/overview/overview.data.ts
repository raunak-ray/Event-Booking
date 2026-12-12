export type KpiIconKey = "calendar" | "receipt" | "ticket" | "clock";

export interface KpiMetric {
  id: string;
  label: string;
  value: string;
  subtitle: string;
  icon: KpiIconKey;
  positive?: boolean;
}

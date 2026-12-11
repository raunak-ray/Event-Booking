export type KpiIconKey = "calendar" | "receipt" | "ticket" | "clock";

export interface KpiMetric {
  id: string;
  label: string;
  value: string;
  subtitle: string;
  icon: KpiIconKey;
  positive?: boolean;
}

export type BookingStatus = "Confirmed" | "Cancelled";

export interface RecentBooking {
  bookingId: string;
  customer: string;
  event: string;
  tickets: number;
  total: number;
  status: BookingStatus;
}

export const RECENT_BOOKINGS: RecentBooking[] = [
  {
    bookingId: "TKT-8942-IND",
    customer: "Maya Lin",
    event: "Design Systems Summit 2026",
    tickets: 2,
    total: 2980,
    status: "Confirmed",
  },
  {
    bookingId: "TKT-8941-JZZ",
    customer: "Daniel Park",
    event: "Blue Note Late Jazz Quartet",
    tickets: 4,
    total: 2600,
    status: "Confirmed",
  },
  {
    bookingId: "TKT-8938-LAB",
    customer: "Elena Rostova",
    event: "Applied AI Product Lab",
    tickets: 1,
    total: 950,
    status: "Confirmed",
  },
  {
    bookingId: "TKT-8935-IND",
    customer: "Marcus Vance",
    event: "Twilight Indie Amphitheater",
    tickets: 2,
    total: 2200,
    status: "Cancelled",
  },
  {
    bookingId: "TKT-8931-EXP",
    customer: "Sora Takahashi",
    event: "Industrial Objects Exhibition",
    tickets: 3,
    total: 1050,
    status: "Confirmed",
  },
  {
    bookingId: "TKT-8928-SYM",
    customer: "Liam O'Connor",
    event: "Winter Chamber Symphony Gala",
    tickets: 2,
    total: 3700,
    status: "Confirmed",
  },
];

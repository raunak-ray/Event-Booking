export type EventBookingStatus = "Confirmed" | "Attended" | "Cancelled";

export interface EventBookingItem {
  bookingId: string;
  customer: string;
  email: string;
  tickets: number;
  totalPaid: number;
  bookingDate: string;
  status: EventBookingStatus;
}

export const DUMMY_EVENT_BOOKINGS: EventBookingItem[] = [
  {
    bookingId: "TKT-8942-IND",
    customer: "Maya Lin",
    email: "maya@example.com",
    tickets: 2,
    totalPaid: 2998,
    bookingDate: "Oct 12, 2026",
    status: "Confirmed",
  },
  {
    bookingId: "TKT-8939-DSS",
    customer: "Daniel Park",
    email: "daniel.p@example.com",
    tickets: 3,
    totalPaid: 4497,
    bookingDate: "Oct 11, 2026",
    status: "Confirmed",
  },
  {
    bookingId: "TKT-8934-DSS",
    customer: "Elena Rostova",
    email: "elena@example.com",
    tickets: 1,
    totalPaid: 1499,
    bookingDate: "Oct 10, 2026",
    status: "Confirmed",
  },
  {
    bookingId: "TKT-8925-DSS",
    customer: "Marcus Vance",
    email: "marcus.v@example.com",
    tickets: 2,
    totalPaid: 2998,
    bookingDate: "Oct 08, 2026",
    status: "Cancelled",
  },
  {
    bookingId: "TKT-8918-DSS",
    customer: "Sora Takahashi",
    email: "sora.t@example.com",
    tickets: 4,
    totalPaid: 5996,
    bookingDate: "Oct 06, 2026",
    status: "Confirmed",
  },
  {
    bookingId: "TKT-8912-DSS",
    customer: "Liam O'Connor",
    email: "liam@example.com",
    tickets: 1,
    totalPaid: 1499,
    bookingDate: "Oct 04, 2026",
    status: "Attended",
  },
];

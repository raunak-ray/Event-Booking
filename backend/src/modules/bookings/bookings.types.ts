export type BookingStatus = "confirmed" | "cancelled";

export type BookingEventSummary = {
  id: number;
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string;
  imageUrl: string | null;
  ticketPrice: number;
  seatsAvailable: number;
};

export type BookingUserSummary = {
  id: string;
  name: string;
  email: string;
};

export type PublicBooking = {
  id: number;
  bookingCode: string;
  eventId: number;
  userId: string;
  attendeeName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  status: BookingStatus;
  cancelledAt: string | null;
  createdAt: string;
  updatedAt: string;
  event: BookingEventSummary;
  user?: BookingUserSummary;
};

export type BookingPaginationMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type PaginatedBookingsResult = {
  bookings: PublicBooking[];
  pagination: BookingPaginationMeta;
};

export type PublicEvent = {
  id: number;
  eventCode: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
  venue: string;
  category: string;
  dateTime: Date;
  ticketPrice: number;
  totalSeats: number;
  seatsAvailable: number;
  createdAt: Date;
  updatedAt: Date;
};

export type PaginationMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type PaginatedEventsResult = {
  events: PublicEvent[];
  categories: string[];
  pagination: PaginationMeta;
};

export type AdminEventStats = {
  totalEvents: number;
  totalCategories: number;
  upcomingEvents: number;
  nextEventDate: string | null;
  totalBookings: number;
  totalTicketsSold: number;
};

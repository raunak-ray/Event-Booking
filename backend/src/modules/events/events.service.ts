import type { EventRow } from "../../db/schema/index";
import { ConflictError, NotFoundError } from "../../utils/AppError";
import type { EventsRepository } from "./events.repository";
import type {
  AdminEventStats,
  PaginatedEventsResult,
  PublicEvent,
} from "./events.types";
import type {
  CreateEventInput,
  ListEventsQuery,
  UpdateEventInput,
} from "./events.validation";

/**
 * Business logic for event creation, editing, deletion, seat allocation, and paginated listing.
 */
export class EventsService {
  constructor(private readonly eventsRepository: EventsRepository) {}

  async listPublic(query: ListEventsQuery): Promise<PaginatedEventsResult> {
    return this.listWithFilter(query, true);
  }

  async listAdmin(query: ListEventsQuery): Promise<PaginatedEventsResult> {
    return this.listWithFilter(query, false);
  }

  async getByCode(eventCode: string): Promise<PublicEvent> {
    const event = await this.eventsRepository.findByCode(eventCode);
    if (!event) {
      throw new NotFoundError("Event not found. It may have been removed.");
    }

    return this.toPublicEvent(event);
  }

  async getAdminStats(): Promise<AdminEventStats> {
    return this.eventsRepository.getAdminStats();
  }

  async createEvent(input: CreateEventInput): Promise<PublicEvent> {
    const existing = await this.eventsRepository.findByCode(input.eventCode);
    if (existing) {
      throw new ConflictError(
        `An event with the same code '${input.eventCode}' already exists. Please change the event code and try again.`,
      );
    }

    const created = await this.eventsRepository.create({
      eventCode: input.eventCode,
      name: input.name,
      description: input.description ?? null,
      imageUrl: input.imageUrl ?? null,
      venue: input.venue,
      category: input.category,
      dateTime: input.dateTime,
      pricePaise: this.toPaise(input.ticketPrice),
      totalSeats: input.seatsAvailable,
      seatsAvailable: input.seatsAvailable,
    });

    return this.toPublicEvent(created);
  }

  async updateEvent(id: number, input: UpdateEventInput): Promise<PublicEvent> {
    const existing = await this.eventsRepository.findById(id);
    if (!existing) {
      throw new NotFoundError("Event not found. It may have been deleted.");
    }

    if (input.eventCode && input.eventCode !== existing.eventCode) {
      const codeOwner = await this.eventsRepository.findByCode(input.eventCode);
      if (codeOwner && codeOwner.id !== id) {
        throw new ConflictError(
          `An event with the same code '${input.eventCode}' already exists. Please change the event code and try again.`,
        );
      }
    }

    const nextTotalSeats =
      input.seatsAvailable !== undefined
        ? Math.max(
            existing.totalSeats +
              (input.seatsAvailable - existing.seatsAvailable),
            input.seatsAvailable,
          )
        : undefined;

    const updated = await this.eventsRepository.update(id, {
      eventCode: input.eventCode,
      name: input.name,
      description: input.description,
      imageUrl: input.imageUrl,
      venue: input.venue,
      category: input.category,
      dateTime: input.dateTime,
      pricePaise:
        input.ticketPrice !== undefined
          ? this.toPaise(input.ticketPrice)
          : undefined,
      seatsAvailable: input.seatsAvailable,
      totalSeats: nextTotalSeats,
    });

    if (!updated) {
      throw new NotFoundError("Event not found. It may have been deleted.");
    }

    return this.toPublicEvent(updated);
  }

  async deleteEvent(id: number): Promise<PublicEvent> {
    const deleted = await this.eventsRepository.delete(id);
    if (!deleted) {
      throw new NotFoundError("Event not found. It may have been deleted.");
    }

    return this.toPublicEvent(deleted);
  }

  async addSeats(id: number, seats: number): Promise<PublicEvent> {
    const updated = await this.eventsRepository.addSeats(id, seats);
    if (!updated) {
      throw new NotFoundError("Event not found. It may have been deleted.");
    }

    return this.toPublicEvent(updated);
  }

  private async listWithFilter(
    query: ListEventsQuery,
    onlyUpcoming: boolean,
  ): Promise<PaginatedEventsResult> {
    const { rows, categories, total } =
      await this.eventsRepository.findPaginated({
        page: query.page,
        limit: query.limit,
        search: query.search,
        category: query.category,
        onlyUpcoming,
      });

    return {
      events: rows.map((row) => this.toPublicEvent(row)),
      categories,
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: total === 0 ? 0 : Math.ceil(total / query.limit),
      },
    };
  }

  private toPaise(priceInr: number): number {
    return Math.round(priceInr * 100);
  }

  private toPublicEvent(row: EventRow): PublicEvent {
    return {
      id: row.id,
      eventCode: row.eventCode,
      name: row.name,
      description: row.description,
      imageUrl: row.imageUrl,
      venue: row.venue,
      category: row.category,
      dateTime: row.dateTime,
      ticketPrice: Number((row.pricePaise / 100).toFixed(2)),
      totalSeats: row.totalSeats,
      seatsAvailable: row.seatsAvailable,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    };
  }
}

import fs from "node:fs";
import type { Request, Response } from "express";
import { BadRequestError } from "../../utils/AppError";
import { successResponse } from "../../utils/responseHelpers";
import type { EventsService } from "./events.service";
import type {
  AddSeatsInput,
  CreateEventInput,
  EventCodeParam,
  EventIdParam,
  ListEventsQuery,
  UpdateEventInput,
} from "./events.validation";

function cleanupUploadedFile(req: Request): void {
  if (req.file?.path) {
    fs.promises.unlink(req.file.path).catch(() => {});
  }
}

/**
 * HTTP handlers for event listing, admin event CRUD, seat additions, and image uploads.
 */
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  listPublic = async (req: Request, res: Response): Promise<Response> => {
    const query = req.query as unknown as ListEventsQuery;
    const data = await this.eventsService.listPublic(query);

    return successResponse(res, {
      statusCode: 200,
      message: "Upcoming events retrieved successfully",
      data,
    });
  };

  listAdmin = async (req: Request, res: Response): Promise<Response> => {
    const query = req.query as unknown as ListEventsQuery;
    const data = await this.eventsService.listAdmin(query);

    return successResponse(res, {
      statusCode: 200,
      message: "Admin events retrieved successfully",
      data,
    });
  };

  getByCode = async (req: Request, res: Response): Promise<Response> => {
    const { eventCode } = req.params as unknown as EventCodeParam;
    const event = await this.eventsService.getByCode(eventCode);

    return successResponse(res, {
      statusCode: 200,
      message: "Event retrieved successfully",
      data: { event },
    });
  };

  getAdminStats = async (_req: Request, res: Response): Promise<Response> => {
    const stats = await this.eventsService.getAdminStats();

    return successResponse(res, {
      statusCode: 200,
      message: "Admin stats retrieved successfully",
      data: { stats },
    });
  };

  uploadImage = (req: Request, res: Response): Response => {
    if (!req.file) {
      throw new BadRequestError("Please select an image file to upload");
    }

    return successResponse(res, {
      statusCode: 201,
      message: "Event image uploaded successfully",
      data: {
        imageUrl: `/uploads/events/${req.file.filename}`,
      },
    });
  };

  create = async (req: Request, res: Response): Promise<Response> => {
    try {
      const input = req.body as CreateEventInput;
      const event = await this.eventsService.createEvent(input);

      return successResponse(res, {
        statusCode: 201,
        message: "Event created successfully",
        data: { event },
      });
    } catch (error) {
      cleanupUploadedFile(req);
      throw error;
    }
  };

  update = async (req: Request, res: Response): Promise<Response> => {
    try {
      const { id } = req.params as unknown as EventIdParam;
      const input = req.body as UpdateEventInput;
      const event = await this.eventsService.updateEvent(id, input);

      return successResponse(res, {
        statusCode: 200,
        message: "Event updated successfully",
        data: { event },
      });
    } catch (error) {
      cleanupUploadedFile(req);
      throw error;
    }
  };

  remove = async (req: Request, res: Response): Promise<Response> => {
    const { id } = req.params as unknown as EventIdParam;
    const event = await this.eventsService.deleteEvent(id);

    return successResponse(res, {
      statusCode: 200,
      message: "Event deleted successfully",
      data: { event },
    });
  };

  addSeats = async (req: Request, res: Response): Promise<Response> => {
    const { id } = req.params as unknown as EventIdParam;
    const { seats } = req.body as AddSeatsInput;
    const event = await this.eventsService.addSeats(id, seats);

    return successResponse(res, {
      statusCode: 200,
      message: `${seats} seats added successfully`,
      data: { event },
    });
  };
}

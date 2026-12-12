import { Router } from "express";
import { uploadEventImage } from "../../middleware/upload.middleware";
import { validate } from "../../middleware/validate.middleware";
import { authMiddleware } from "../auth/auth.middleware";
import { EventsController } from "./events.controller";
import { EventsRepository } from "./events.repository";
import { EventsService } from "./events.service";
import {
  addSeatsSchema,
  createEventSchema,
  eventCodeParamSchema,
  eventIdParamSchema,
  listEventsQuerySchema,
  updateEventSchema,
} from "./events.validation";

const eventsRepository = new EventsRepository();
export const eventsService = new EventsService(eventsRepository);
const eventsController = new EventsController(eventsService);

export const eventsRouter = Router();

eventsRouter.get(
  "/",
  validate(listEventsQuerySchema, "query"),
  eventsController.listPublic,
);

eventsRouter.get(
  "/admin/stats",
  authMiddleware.authenticate,
  authMiddleware.requireRole("admin"),
  eventsController.getAdminStats,
);

eventsRouter.get(
  "/admin",
  authMiddleware.authenticate,
  authMiddleware.requireRole("admin"),
  validate(listEventsQuerySchema, "query"),
  eventsController.listAdmin,
);

eventsRouter.get(
  "/:eventCode",
  validate(eventCodeParamSchema, "params"),
  eventsController.getByCode,
);

eventsRouter.post(
  "/upload",
  authMiddleware.authenticate,
  authMiddleware.requireRole("admin"),
  uploadEventImage(true),
  eventsController.uploadImage,
);

eventsRouter.post(
  "/",
  authMiddleware.authenticate,
  authMiddleware.requireRole("admin"),
  uploadEventImage(false),
  validate(createEventSchema),
  eventsController.create,
);

eventsRouter.put(
  "/:id",
  authMiddleware.authenticate,
  authMiddleware.requireRole("admin"),
  validate(eventIdParamSchema, "params"),
  uploadEventImage(false),
  validate(updateEventSchema),
  eventsController.update,
);

eventsRouter.delete(
  "/:id",
  authMiddleware.authenticate,
  authMiddleware.requireRole("admin"),
  validate(eventIdParamSchema, "params"),
  eventsController.remove,
);

eventsRouter.post(
  "/:id/add-seats",
  authMiddleware.authenticate,
  authMiddleware.requireRole("admin"),
  validate(eventIdParamSchema, "params"),
  validate(addSeatsSchema),
  eventsController.addSeats,
);

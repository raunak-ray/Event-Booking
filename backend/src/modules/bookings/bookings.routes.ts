import { Router } from "express";
import { validate } from "../../middleware/validate.middleware";
import { authMiddleware } from "../auth/auth.middleware";
import { BookingsController } from "./bookings.controller";
import { BookingsRepository } from "./bookings.repository";
import { BookingsService } from "./bookings.service";
import {
  bookingIdParamSchema,
  createBookingSchema,
  listAdminBookingsQuerySchema,
  listMyBookingsQuerySchema,
} from "./bookings.validation";

const bookingsRepository = new BookingsRepository();
export const bookingsService = new BookingsService(bookingsRepository);
const bookingsController = new BookingsController(bookingsService);

export const bookingsRouter = Router();

bookingsRouter.post(
  "/",
  authMiddleware.authenticate,
  validate(createBookingSchema),
  bookingsController.create,
);

bookingsRouter.get(
  "/me",
  authMiddleware.authenticate,
  validate(listMyBookingsQuerySchema, "query"),
  bookingsController.listMine,
);

bookingsRouter.get(
  "/admin",
  authMiddleware.authenticate,
  authMiddleware.requireRole("admin"),
  validate(listAdminBookingsQuerySchema, "query"),
  bookingsController.listAdmin,
);

bookingsRouter.get(
  "/:id",
  authMiddleware.authenticate,
  validate(bookingIdParamSchema, "params"),
  bookingsController.getById,
);

bookingsRouter.post(
  "/:id/cancel",
  authMiddleware.authenticate,
  validate(bookingIdParamSchema, "params"),
  bookingsController.cancel,
);

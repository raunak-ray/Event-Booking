import path from "node:path";
import cookieParser from "cookie-parser";
import cors from "cors";
import express, { type Request, type Response } from "express";
import { env } from "./config/env";
import errorMiddleware from "./middleware/error.middleware";
import notFoundMiddleware from "./middleware/notFound.middleware";
import requestLoggerMiddleware from "./middleware/requestLogger.middleware";
import { authRouter } from "./modules/auth/auth.routes";
import { bookingsRouter } from "./modules/bookings/bookings.routes";
import { eventsRouter } from "./modules/events/events.routes";
import { getTimeStamp } from "./utils/helpers";
import { successResponse } from "./utils/responseHelpers";

const app = express();

app.use(requestLoggerMiddleware);

app.use(
  cors({
    origin: env.FRONTEND_ORIGIN,
    credentials: true,
  }),
);
app.use(cookieParser());
app.use(express.json());
app.use("/uploads", express.static(path.resolve(process.cwd(), "uploads")));

// Health check
app.get("/health", (_req: Request, res: Response) =>
  successResponse(res, {
    statusCode: 200,
    message: "API is up and running",
    data: {
      status: "ok",
      uptime: Math.round(process.uptime()),
      timestamp: getTimeStamp(),
    },
  }),
);

// Feature modules
app.use("/api/auth", authRouter);
app.use("/api/events", eventsRouter);
app.use("/api/bookings", bookingsRouter);

// Unknown routes → 404, then every error gets formatted in one place.
app.use(notFoundMiddleware);
app.use(errorMiddleware);

export default app;

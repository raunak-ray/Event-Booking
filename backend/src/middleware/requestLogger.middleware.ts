import type { NextFunction, Request, Response } from "express";
import { getTimeStamp } from "../utils/helpers";

/**
 * Logs every request when it arrives and its response when it finishes.
 * Error responses are left to errorMiddleware so they are not logged twice.
 */
export default function requestLoggerMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const startedAt = Date.now();

  console.log(`[${getTimeStamp()}] [Request] ${req.method} ${req.originalUrl}`);

  res.on("finish", () => {
    if (res.statusCode >= 400) {
      return;
    }

    console.log(
      `[${getTimeStamp()}] [Response] ${res.statusCode} ${req.method} ${req.originalUrl} - ${Date.now() - startedAt}ms`,
    );
  });

  next();
}

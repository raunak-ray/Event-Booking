import type { NextFunction, Request, Response } from "express";
import type { z } from "zod";
import { BadRequestError } from "../utils/AppError";

export type ValidationTarget = "body" | "query" | "params";

/**
 * Validates `req[type]` against a Zod schema and attaches parsed data back onto `req`.
 * Express 5 defines `req.query` as a read-only getter, so query values are replaced via `Object.defineProperty`.
 */
export function validate<T extends z.ZodType>(
  schema: T,
  type: ValidationTarget = "body",
) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req[type]);

    if (!result.success) {
      const fields = result.error.issues.map((issue) => ({
        field: issue.path.join(".") || type,
        message: issue.message,
      }));

      return next(new BadRequestError("Validation failed", fields));
    }

    if (type === "query") {
      Object.defineProperty(req, "query", {
        value: result.data,
        writable: true,
        enumerable: true,
        configurable: true,
      });
    } else {
      req[type] = result.data;
    }

    next();
  };
}

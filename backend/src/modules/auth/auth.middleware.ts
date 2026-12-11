import type { NextFunction, Request, RequestHandler, Response } from "express";
import { ForbiddenError, UnauthorizedError } from "../../utils/AppError";
import { AuthRepository } from "./auth.repository";
import { AuthService } from "./auth.service";
import { SESSION_COOKIE_NAME, type UserRole } from "./auth.types";

/**
 * Authentication and role-based access control (RBAC) guards.
 */
export class AuthMiddleware {
  constructor(private readonly authService: AuthService) {}

  authenticate = (req: Request, _res: Response, next: NextFunction): void => {
    const token = this.extractToken(req);
    if (!token) {
      return next(new UnauthorizedError("Authentication required"));
    }

    try {
      const payload = this.authService.verifyToken(token);
      req.user = {
        id: payload.sub,
        name: payload.name,
        email: payload.email,
        role: payload.role,
      };
      next();
    } catch (error) {
      next(error);
    }
  };

  requireRole = (...allowedRoles: UserRole[]): RequestHandler => {
    return (req: Request, _res: Response, next: NextFunction): void => {
      if (!req.user) {
        return next(new UnauthorizedError("Authentication required"));
      }

      if (!allowedRoles.includes(req.user.role)) {
        return next(
          new ForbiddenError(
            "You do not have permission to perform this action",
          ),
        );
      }

      next();
    };
  };

  private extractToken(req: Request): string | undefined {
    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith("Bearer ")) {
      const token = authHeader.slice(7).trim();
      if (token.length > 0) {
        return token;
      }
    }

    const cookies = req.cookies as Record<string, unknown> | undefined;
    const cookieToken = cookies?.[SESSION_COOKIE_NAME];
    if (typeof cookieToken === "string" && cookieToken.length > 0) {
      return cookieToken;
    }

    return undefined;
  }
}

const authRepository = new AuthRepository();
export const authService = new AuthService(authRepository);
export const authMiddleware = new AuthMiddleware(authService);

import type { CookieOptions, Request, Response } from "express";
import { env } from "../../config/env";
import { UnauthorizedError } from "../../utils/AppError";
import { logAction } from "../../utils/logger";
import { successResponse } from "../../utils/responseHelpers";
import type { AuthService } from "./auth.service";
import { SESSION_COOKIE_NAME } from "./auth.types";
import type { LoginInput, RegisterInput } from "./auth.validation";

const SESSION_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * HTTP handlers for authentication endpoints.
 */
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  register = async (req: Request, res: Response): Promise<Response> => {
    const input = req.body as RegisterInput;
    const result = await this.authService.register(input);

    logAction(result.user.id, "REGISTER", `email=${result.user.email}`);

    res.cookie(SESSION_COOKIE_NAME, result.token, this.getCookieOptions());

    return successResponse(res, {
      statusCode: 201,
      message: "Account created successfully",
      data: result,
    });
  };

  login = async (req: Request, res: Response): Promise<Response> => {
    const input = req.body as LoginInput;
    const result = await this.authService.login(input);

    logAction(result.user.id, "LOGIN", `email=${result.user.email}`);

    res.cookie(SESSION_COOKIE_NAME, result.token, this.getCookieOptions());

    return successResponse(res, {
      statusCode: 200,
      message: "Signed in successfully",
      data: result,
    });
  };

  logout = (_req: Request, res: Response): Response => {
    res.clearCookie(SESSION_COOKIE_NAME, {
      httpOnly: true,
      sameSite: "lax",
      secure: env.COOKIE_SECURE,
      path: "/",
    });

    return successResponse(res, {
      statusCode: 200,
      message: "Signed out successfully",
    });
  };

  me = (req: Request, res: Response): Response => {
    if (!req.user) {
      throw new UnauthorizedError("Authentication required");
    }

    return successResponse(res, {
      statusCode: 200,
      message: "Authenticated user retrieved",
      data: { user: req.user },
    });
  };

  private getCookieOptions(): CookieOptions {
    return {
      httpOnly: true,
      sameSite: "lax",
      secure: env.COOKIE_SECURE,
      path: "/",
      maxAge: SESSION_MAX_AGE_MS,
    };
  }
}

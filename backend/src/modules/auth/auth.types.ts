export type UserRole = "user" | "admin";

export const SESSION_COOKIE_NAME = "ticketry_session";

export type PublicUser = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: Date;
};

export type AuthenticatedUser = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
};

export type AuthResult = {
  user: PublicUser;
  token: string;
};

export type AuthTokenPayload = {
  sub: string;
  name: string;
  email: string;
  role: UserRole;
};

declare module "express-serve-static-core" {
  interface Request {
    user?: AuthenticatedUser;
  }
}

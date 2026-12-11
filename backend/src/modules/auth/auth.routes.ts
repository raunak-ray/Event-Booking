import { Router } from "express";
import { validate } from "../../middleware/validate.middleware";
import { AuthController } from "./auth.controller";
import { authMiddleware, authService } from "./auth.middleware";
import { loginSchema, registerSchema } from "./auth.validation";

const authController = new AuthController(authService);

export const authRouter = Router();

authRouter.post("/register", validate(registerSchema), authController.register);
authRouter.post("/login", validate(loginSchema), authController.login);
authRouter.post("/logout", authController.logout);
authRouter.get("/me", authMiddleware.authenticate, authController.me);

import { Router } from "express";
import { asyncHandler } from "../../../../shared/http/async-handler";
import { authController, authService } from "../../auth.dependencies";
import { authMiddleware } from "../middlewares/auth.middleware";

export const authRouter = Router();

authRouter.post("/login", asyncHandler(authController.login));
authRouter.post("/refresh", asyncHandler(authController.refresh));
authRouter.post("/logout", asyncHandler(authController.logout));
authRouter.get(
  "/me",
  authMiddleware(authService),
  asyncHandler(authController.me),
);

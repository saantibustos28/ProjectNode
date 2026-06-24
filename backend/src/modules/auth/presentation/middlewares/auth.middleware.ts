import { NextFunction, Request, Response } from "express";
import { AppError } from "../../../../shared/errors/app-error";
import { AuthService } from "../../application/services/auth.service";

export const authMiddleware =
  (authService: AuthService) =>
  (req: Request, _res: Response, next: NextFunction) => {
    const authorization = req.headers.authorization;

    if (!authorization?.startsWith("Bearer ")) {
      return next(
        new AppError(401, "Bearer access token is required", "AUTHENTICATION_REQUIRED"),
      );
    }

    const token = authorization.replace("Bearer ", "").trim();
    const payload = authService.verifyAccessToken(token);

    req.user = {
      id: payload.sub,
      tenantId: payload.tenantId,
      roleId: payload.roleId,
      roleCode: payload.roleCode,
      email: payload.email,
    };

    return next();
  };

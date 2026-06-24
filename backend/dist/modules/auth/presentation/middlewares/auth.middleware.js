"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authMiddleware = void 0;
const app_error_1 = require("../../../../shared/errors/app-error");
const authMiddleware = (authService) => (req, _res, next) => {
    const authorization = req.headers.authorization;
    if (!authorization?.startsWith("Bearer ")) {
        return next(new app_error_1.AppError(401, "Bearer access token is required", "AUTHENTICATION_REQUIRED"));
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
exports.authMiddleware = authMiddleware;

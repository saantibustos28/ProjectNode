"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthController = void 0;
const app_error_1 = require("../../../../shared/errors/app-error");
const login_dto_1 = require("../../application/dto/login.dto");
const logout_dto_1 = require("../../application/dto/logout.dto");
const refresh_token_dto_1 = require("../../application/dto/refresh-token.dto");
class AuthController {
    authService;
    constructor(authService) {
        this.authService = authService;
    }
    login = async (req, res) => {
        const dto = login_dto_1.loginSchema.parse(req.body);
        const result = await this.authService.login(dto, {
            userAgent: req.headers["user-agent"],
            ipAddress: req.ip,
        });
        return res.status(200).json(result);
    };
    refresh = async (req, res) => {
        const dto = refresh_token_dto_1.refreshTokenSchema.parse(req.body);
        const result = await this.authService.refresh(dto);
        return res.status(200).json(result);
    };
    logout = async (req, res) => {
        const dto = logout_dto_1.logoutSchema.parse(req.body);
        await this.authService.logout(dto);
        return res.status(204).send();
    };
    me = async (req, res) => {
        if (!req.user) {
            throw new app_error_1.AppError(401, "Authentication required", "AUTHENTICATION_REQUIRED");
        }
        const result = await this.authService.me(req.user.id);
        return res.status(200).json(result);
    };
}
exports.AuthController = AuthController;

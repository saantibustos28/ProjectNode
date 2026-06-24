"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const bcrypt_1 = __importDefault(require("bcrypt"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const crypto_1 = require("crypto");
const client_1 = require("@prisma/client");
const env_1 = require("../../../../config/env");
const app_error_1 = require("../../../../shared/errors/app-error");
const REFRESH_TOKEN_SALT_ROUNDS = 12;
class AuthService {
    authRepository;
    constructor(authRepository) {
        this.authRepository = authRepository;
    }
    async login(dto, metadata) {
        const user = await this.authRepository.findUserByEmail(dto.email);
        if (!user || user.status !== client_1.UserStatus.ACTIVE) {
            throw new app_error_1.AppError(401, "Invalid email or password", "INVALID_CREDENTIALS");
        }
        const passwordMatches = await bcrypt_1.default.compare(dto.password, user.passwordHash);
        if (!passwordMatches) {
            throw new app_error_1.AppError(401, "Invalid email or password", "INVALID_CREDENTIALS");
        }
        await this.authRepository.updateLastLogin(user.id);
        return this.issueTokenPair(user, metadata);
    }
    async refresh(dto) {
        const payload = this.verifyRefreshToken(dto.refreshToken);
        const storedToken = await this.authRepository.findRefreshTokenById(payload.tokenId);
        if (!storedToken || storedToken.userId !== payload.sub) {
            throw new app_error_1.AppError(401, "Invalid refresh token", "INVALID_REFRESH_TOKEN");
        }
        if (storedToken.revokedAt || storedToken.expiresAt <= new Date()) {
            throw new app_error_1.AppError(401, "Expired or revoked refresh token", "INVALID_REFRESH_TOKEN");
        }
        const tokenMatches = await bcrypt_1.default.compare(dto.refreshToken, storedToken.tokenHash);
        if (!tokenMatches) {
            throw new app_error_1.AppError(401, "Invalid refresh token", "INVALID_REFRESH_TOKEN");
        }
        if (storedToken.user.status !== client_1.UserStatus.ACTIVE ||
            storedToken.user.deletedAt ||
            storedToken.user.tenant.deletedAt) {
            throw new app_error_1.AppError(401, "User is not active", "USER_NOT_ACTIVE");
        }
        await this.authRepository.revokeRefreshToken(storedToken.id);
        return this.issueTokenPair(storedToken.user, {});
    }
    async logout(dto) {
        const payload = this.verifyRefreshToken(dto.refreshToken);
        const storedToken = await this.authRepository.findRefreshTokenById(payload.tokenId);
        if (storedToken && !storedToken.revokedAt) {
            await this.authRepository.revokeRefreshToken(storedToken.id);
        }
    }
    async me(userId) {
        const user = await this.authRepository.findActiveUserById(userId);
        if (!user) {
            throw new app_error_1.AppError(404, "Authenticated user not found", "USER_NOT_FOUND");
        }
        return this.toUserResponse(user);
    }
    verifyAccessToken(token) {
        try {
            return jsonwebtoken_1.default.verify(token, env_1.env.jwtAccessSecret);
        }
        catch {
            throw new app_error_1.AppError(401, "Invalid or expired access token", "INVALID_ACCESS_TOKEN");
        }
    }
    verifyRefreshToken(token) {
        try {
            return jsonwebtoken_1.default.verify(token, env_1.env.jwtRefreshSecret);
        }
        catch {
            throw new app_error_1.AppError(401, "Invalid or expired refresh token", "INVALID_REFRESH_TOKEN");
        }
    }
    async issueTokenPair(user, metadata) {
        const refreshExpiresAt = this.getRefreshExpirationDate();
        const refreshTokenRecord = await this.authRepository.createRefreshToken({
            userId: user.id,
            tokenHash: `pending:${(0, crypto_1.randomUUID)()}`,
            expiresAt: refreshExpiresAt,
            userAgent: metadata.userAgent,
            ipAddress: metadata.ipAddress,
        });
        const accessPayload = {
            sub: user.id,
            tenantId: user.tenantId,
            roleId: user.roleId,
            roleCode: user.role.code,
            email: user.email,
        };
        const accessToken = jsonwebtoken_1.default.sign(accessPayload, env_1.env.jwtAccessSecret, {
            expiresIn: env_1.env.jwtAccessExpiresIn,
        });
        const refreshToken = jsonwebtoken_1.default.sign({ sub: user.id, tokenId: refreshTokenRecord.id }, env_1.env.jwtRefreshSecret, { expiresIn: env_1.env.jwtRefreshExpiresIn });
        const refreshTokenHash = await bcrypt_1.default.hash(refreshToken, REFRESH_TOKEN_SALT_ROUNDS);
        await this.authRepository.updateRefreshTokenHash(refreshTokenRecord.id, refreshTokenHash);
        return {
            accessToken,
            refreshToken,
            user: this.toUserResponse(user),
        };
    }
    getRefreshExpirationDate() {
        const now = new Date();
        const expiresIn = env_1.env.jwtRefreshExpiresIn;
        const match = /^(\d+)([dhms])$/.exec(expiresIn);
        if (!match) {
            now.setDate(now.getDate() + 7);
            return now;
        }
        const amount = Number(match[1]);
        const unit = match[2];
        const multipliers = {
            s: 1000,
            m: 60 * 1000,
            h: 60 * 60 * 1000,
            d: 24 * 60 * 60 * 1000,
        };
        return new Date(now.getTime() + amount * multipliers[unit]);
    }
    toUserResponse(user) {
        return {
            id: user.id,
            tenantId: user.tenantId,
            role: {
                id: user.role.id,
                code: user.role.code,
                name: user.role.name,
            },
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            status: user.status,
        };
    }
}
exports.AuthService = AuthService;

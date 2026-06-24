"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthRepository = void 0;
const client_1 = require("@prisma/client");
class AuthRepository {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    findUserByEmail(email) {
        return this.prisma.user.findFirst({
            where: {
                email,
                deletedAt: null,
                tenant: {
                    deletedAt: null,
                },
            },
            include: {
                role: true,
            },
        });
    }
    findActiveUserById(id) {
        return this.prisma.user.findFirst({
            where: {
                id,
                status: client_1.UserStatus.ACTIVE,
                deletedAt: null,
                tenant: {
                    deletedAt: null,
                },
            },
            include: {
                role: true,
            },
        });
    }
    updateLastLogin(userId) {
        return this.prisma.user.update({
            where: { id: userId },
            data: { lastLoginAt: new Date() },
        });
    }
    createRefreshToken(data) {
        return this.prisma.refreshToken.create({
            data,
        });
    }
    updateRefreshTokenHash(id, tokenHash) {
        return this.prisma.refreshToken.update({
            where: { id },
            data: { tokenHash },
        });
    }
    findRefreshTokenById(id) {
        return this.prisma.refreshToken.findUnique({
            where: { id },
            include: {
                user: {
                    include: {
                        role: true,
                        tenant: true,
                    },
                },
            },
        });
    }
    revokeRefreshToken(id) {
        return this.prisma.refreshToken.update({
            where: { id },
            data: { revokedAt: new Date() },
        });
    }
}
exports.AuthRepository = AuthRepository;

import { PrismaClient, UserStatus } from "@prisma/client";

export class AuthRepository {
  constructor(private readonly prisma: PrismaClient) {}

  findUserByEmail(email: string) {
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

  findActiveUserById(id: string) {
    return this.prisma.user.findFirst({
      where: {
        id,
        status: UserStatus.ACTIVE,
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

  updateLastLogin(userId: string) {
    return this.prisma.user.update({
      where: { id: userId },
      data: { lastLoginAt: new Date() },
    });
  }

  createRefreshToken(data: {
    userId: string;
    tokenHash: string;
    expiresAt: Date;
    userAgent?: string;
    ipAddress?: string;
  }) {
    return this.prisma.refreshToken.create({
      data,
    });
  }

  updateRefreshTokenHash(id: string, tokenHash: string) {
    return this.prisma.refreshToken.update({
      where: { id },
      data: { tokenHash },
    });
  }

  findRefreshTokenById(id: string) {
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

  revokeRefreshToken(id: string) {
    return this.prisma.refreshToken.update({
      where: { id },
      data: { revokedAt: new Date() },
    });
  }
}

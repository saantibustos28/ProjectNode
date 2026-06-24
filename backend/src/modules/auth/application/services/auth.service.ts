import bcrypt from "bcrypt";
import jwt, { SignOptions } from "jsonwebtoken";
import { randomUUID } from "crypto";
import { UserStatus } from "@prisma/client";
import { env } from "../../../../config/env";
import { AppError } from "../../../../shared/errors/app-error";
import { AuthRepository } from "../../infrastructure/repositories/auth.repository";
import { AuthResponseDto, AuthUserResponseDto } from "../dto/auth-response.dto";
import { LoginDto } from "../dto/login.dto";
import { LogoutDto } from "../dto/logout.dto";
import { RefreshTokenDto } from "../dto/refresh-token.dto";
import { AccessTokenPayload, RefreshTokenPayload } from "../../domain/token-payload";

const REFRESH_TOKEN_SALT_ROUNDS = 12;

export class AuthService {
  constructor(private readonly authRepository: AuthRepository) {}

  async login(
    dto: LoginDto,
    metadata: { userAgent?: string; ipAddress?: string },
  ): Promise<AuthResponseDto> {
    const user = await this.authRepository.findUserByEmail(dto.email);

    if (!user || user.status !== UserStatus.ACTIVE) {
      throw new AppError(401, "Invalid email or password", "INVALID_CREDENTIALS");
    }

    const passwordMatches = await bcrypt.compare(dto.password, user.passwordHash);

    if (!passwordMatches) {
      throw new AppError(401, "Invalid email or password", "INVALID_CREDENTIALS");
    }

    await this.authRepository.updateLastLogin(user.id);

    return this.issueTokenPair(user, metadata);
  }

  async refresh(dto: RefreshTokenDto): Promise<AuthResponseDto> {
    const payload = this.verifyRefreshToken(dto.refreshToken);
    const storedToken = await this.authRepository.findRefreshTokenById(payload.tokenId);

    if (!storedToken || storedToken.userId !== payload.sub) {
      throw new AppError(401, "Invalid refresh token", "INVALID_REFRESH_TOKEN");
    }

    if (storedToken.revokedAt || storedToken.expiresAt <= new Date()) {
      throw new AppError(401, "Expired or revoked refresh token", "INVALID_REFRESH_TOKEN");
    }

    const tokenMatches = await bcrypt.compare(dto.refreshToken, storedToken.tokenHash);

    if (!tokenMatches) {
      throw new AppError(401, "Invalid refresh token", "INVALID_REFRESH_TOKEN");
    }

    if (
      storedToken.user.status !== UserStatus.ACTIVE ||
      storedToken.user.deletedAt ||
      storedToken.user.tenant.deletedAt
    ) {
      throw new AppError(401, "User is not active", "USER_NOT_ACTIVE");
    }

    await this.authRepository.revokeRefreshToken(storedToken.id);

    return this.issueTokenPair(storedToken.user, {});
  }

  async logout(dto: LogoutDto): Promise<void> {
    const payload = this.verifyRefreshToken(dto.refreshToken);
    const storedToken = await this.authRepository.findRefreshTokenById(payload.tokenId);

    if (storedToken && !storedToken.revokedAt) {
      await this.authRepository.revokeRefreshToken(storedToken.id);
    }
  }

  async me(userId: string): Promise<AuthUserResponseDto> {
    const user = await this.authRepository.findActiveUserById(userId);

    if (!user) {
      throw new AppError(404, "Authenticated user not found", "USER_NOT_FOUND");
    }

    return this.toUserResponse(user);
  }

  verifyAccessToken(token: string): AccessTokenPayload {
    try {
      return jwt.verify(token, env.jwtAccessSecret) as AccessTokenPayload;
    } catch {
      throw new AppError(401, "Invalid or expired access token", "INVALID_ACCESS_TOKEN");
    }
  }

  private verifyRefreshToken(token: string): RefreshTokenPayload {
    try {
      return jwt.verify(token, env.jwtRefreshSecret) as RefreshTokenPayload;
    } catch {
      throw new AppError(401, "Invalid or expired refresh token", "INVALID_REFRESH_TOKEN");
    }
  }

  private async issueTokenPair(
    user: Parameters<AuthService["toUserResponse"]>[0],
    metadata: { userAgent?: string; ipAddress?: string },
  ): Promise<AuthResponseDto> {
    const refreshExpiresAt = this.getRefreshExpirationDate();
    const refreshTokenRecord = await this.authRepository.createRefreshToken({
      userId: user.id,
      tokenHash: `pending:${randomUUID()}`,
      expiresAt: refreshExpiresAt,
      userAgent: metadata.userAgent,
      ipAddress: metadata.ipAddress,
    });

    const accessPayload: AccessTokenPayload = {
      sub: user.id,
      tenantId: user.tenantId,
      roleId: user.roleId,
      roleCode: user.role.code,
      email: user.email,
    };

    const accessToken = jwt.sign(accessPayload, env.jwtAccessSecret, {
      expiresIn: env.jwtAccessExpiresIn,
    } as SignOptions);

    const refreshToken = jwt.sign(
      { sub: user.id, tokenId: refreshTokenRecord.id },
      env.jwtRefreshSecret,
      { expiresIn: env.jwtRefreshExpiresIn } as SignOptions,
    );

    const refreshTokenHash = await bcrypt.hash(refreshToken, REFRESH_TOKEN_SALT_ROUNDS);
    await this.authRepository.updateRefreshTokenHash(
      refreshTokenRecord.id,
      refreshTokenHash,
    );

    return {
      accessToken,
      refreshToken,
      user: this.toUserResponse(user),
    };
  }

  private getRefreshExpirationDate(): Date {
    const now = new Date();
    const expiresIn = env.jwtRefreshExpiresIn;
    const match = /^(\d+)([dhms])$/.exec(expiresIn);

    if (!match) {
      now.setDate(now.getDate() + 7);
      return now;
    }

    const amount = Number(match[1]);
    const unit = match[2];
    const multipliers: Record<string, number> = {
      s: 1000,
      m: 60 * 1000,
      h: 60 * 60 * 1000,
      d: 24 * 60 * 60 * 1000,
    };

    return new Date(now.getTime() + amount * multipliers[unit]);
  }

  private toUserResponse(user: {
    id: string;
    tenantId: string;
    roleId: string;
    firstName: string;
    lastName: string;
    email: string;
    status: string;
    role: {
      id: string;
      code: string;
      name: string;
    };
  }): AuthUserResponseDto {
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

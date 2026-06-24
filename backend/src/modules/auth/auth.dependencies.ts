import { prisma } from "../../shared/prisma/client";
import { AuthService } from "./application/services/auth.service";
import { AuthRepository } from "./infrastructure/repositories/auth.repository";
import { AuthController } from "./presentation/controllers/auth.controller";

const authRepository = new AuthRepository(prisma);

export const authService = new AuthService(authRepository);
export const authController = new AuthController(authService);

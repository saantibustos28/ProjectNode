import { Request, Response } from "express";
import { AppError } from "../../../../shared/errors/app-error";
import { AuthService } from "../../application/services/auth.service";
import { loginSchema } from "../../application/dto/login.dto";
import { logoutSchema } from "../../application/dto/logout.dto";
import { refreshTokenSchema } from "../../application/dto/refresh-token.dto";

export class AuthController {
  constructor(private readonly authService: AuthService) {}

  login = async (req: Request, res: Response) => {
    const dto = loginSchema.parse(req.body);
    const result = await this.authService.login(dto, {
      userAgent: req.headers["user-agent"],
      ipAddress: req.ip,
    });

    return res.status(200).json(result);
  };

  refresh = async (req: Request, res: Response) => {
    const dto = refreshTokenSchema.parse(req.body);
    const result = await this.authService.refresh(dto);

    return res.status(200).json(result);
  };

  logout = async (req: Request, res: Response) => {
    const dto = logoutSchema.parse(req.body);
    await this.authService.logout(dto);

    return res.status(204).send();
  };

  me = async (req: Request, res: Response) => {
    if (!req.user) {
      throw new AppError(401, "Authentication required", "AUTHENTICATION_REQUIRED");
    }

    const result = await this.authService.me(req.user.id);

    return res.status(200).json(result);
  };
}

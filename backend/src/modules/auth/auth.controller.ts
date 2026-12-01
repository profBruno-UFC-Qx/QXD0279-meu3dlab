import type { Request, Response } from "express";
import { HTTP_STATUS } from "../../shared/constants/http-status.ts";
import { getAuthUser } from "../../shared/utils/request.ts";
import { toUserResponse } from "../users/users.dto.ts";
import { LoginDto, RegisterDto, type AuthResponse } from "./auth.dto.ts";
import type { AuthService, AuthSession } from "./auth.service.ts";

function toAuthResponse(session: AuthSession): AuthResponse {
  return { token: session.token, user: toUserResponse(session.user) };
}

export class AuthController {
  private readonly authService: AuthService;

  constructor(authService: AuthService) {
    this.authService = authService;
  }

  register = async (req: Request, res: Response): Promise<void> => {
    const input = RegisterDto.parse(req.body);
    const session = await this.authService.register(input);
    res.status(HTTP_STATUS.CREATED).json(toAuthResponse(session));
  };

  login = async (req: Request, res: Response): Promise<void> => {
    const input = LoginDto.parse(req.body);
    const session = await this.authService.login(input);
    res.status(HTTP_STATUS.OK).json(toAuthResponse(session));
  };

  me = async (req: Request, res: Response): Promise<void> => {
    const user = await this.authService.me(getAuthUser(req).id);
    res.status(HTTP_STATUS.OK).json(toUserResponse(user));
  };
}

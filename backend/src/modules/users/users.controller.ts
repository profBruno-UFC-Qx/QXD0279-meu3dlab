import type { Request, Response } from "express";
import { HTTP_STATUS } from "../../shared/constants/http-status.ts";
import { PageQueryDto } from "../../shared/dto/page-query.dto.ts";
import { toPrinterResponse } from "../printers/printers.dto.ts";
import {
  UserListQueryDto,
  UserParamsDto,
  toUserListItemResponse,
  toUserResponse,
} from "./users.dto.ts";
import type { UsersService } from "./users.service.ts";

export class UsersController {
  private readonly usersService: UsersService;

  constructor(usersService: UsersService) {
    this.usersService = usersService;
  }

  list = async (req: Request, res: Response): Promise<void> => {
    const { page, pageSize, sortBy, order } = UserListQueryDto.parse(req.query);
    const result = await this.usersService.list(
      { page, pageSize },
      { sortBy, order },
    );
    res
      .status(HTTP_STATUS.OK)
      .json({ ...result, data: result.data.map(toUserListItemResponse) });
  };

  getById = async (req: Request, res: Response): Promise<void> => {
    const { id } = UserParamsDto.parse(req.params);
    const user = await this.usersService.getById(id);
    res.status(HTTP_STATUS.OK).json(toUserResponse(user));
  };

  listPrinters = async (req: Request, res: Response): Promise<void> => {
    const { id } = UserParamsDto.parse(req.params);
    const page = PageQueryDto.parse(req.query);
    const result = await this.usersService.listPrinters(id, page);
    res
      .status(HTTP_STATUS.OK)
      .json({ ...result, data: result.data.map(toPrinterResponse) });
  };
}

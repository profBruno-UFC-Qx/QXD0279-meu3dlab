import type { Request, Response } from "express";
import { HTTP_STATUS } from "../../shared/constants/http-status.ts";
import { getAuthUser } from "../../shared/utils/request.ts";
import {
  MyPrinterListQueryDto,
  PrinterInputDto,
  PrinterListQueryDto,
  PrinterParamsDto,
  toPrinterResponse,
} from "./printers.dto.ts";
import type { PrintersService } from "./printers.service.ts";

export class PrintersController {
  private readonly printersService: PrintersService;

  constructor(printersService: PrintersService) {
    this.printersService = printersService;
  }

  list = async (req: Request, res: Response): Promise<void> => {
    const { page, pageSize, ...filter } = PrinterListQueryDto.parse(req.query);
    const result = await this.printersService.list(filter, { page, pageSize });
    res
      .status(HTTP_STATUS.OK)
      .json({ ...result, data: result.data.map(toPrinterResponse) });
  };

  listMine = async (req: Request, res: Response): Promise<void> => {
    const { page, pageSize, sortBy, order } = MyPrinterListQueryDto.parse(
      req.query,
    );
    const result = await this.printersService.listByOwner(
      getAuthUser(req).id,
      { page, pageSize },
      { sortBy, order },
    );
    res
      .status(HTTP_STATUS.OK)
      .json({ ...result, data: result.data.map(toPrinterResponse) });
  };

  getById = async (req: Request, res: Response): Promise<void> => {
    const { id } = PrinterParamsDto.parse(req.params);
    const printer = await this.printersService.getById(id);
    res.status(HTTP_STATUS.OK).json(toPrinterResponse(printer));
  };

  create = async (req: Request, res: Response): Promise<void> => {
    const input = PrinterInputDto.parse(req.body);
    const printer = await this.printersService.create(
      getAuthUser(req).id,
      input,
    );
    res.status(HTTP_STATUS.CREATED).json(toPrinterResponse(printer));
  };

  update = async (req: Request, res: Response): Promise<void> => {
    const { id } = PrinterParamsDto.parse(req.params);
    const input = PrinterInputDto.parse(req.body);
    const printer = await this.printersService.update(
      id,
      getAuthUser(req),
      input,
    );
    res.status(HTTP_STATUS.OK).json(toPrinterResponse(printer));
  };

  remove = async (req: Request, res: Response): Promise<void> => {
    const { id } = PrinterParamsDto.parse(req.params);
    await this.printersService.remove(id, getAuthUser(req));
    res.status(HTTP_STATUS.NO_CONTENT).end();
  };
}

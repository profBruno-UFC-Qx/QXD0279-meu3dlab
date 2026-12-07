import type { Request, Response } from "express";
import { HTTP_STATUS } from "../../shared/constants/http-status.ts";
import { PageQueryDto } from "../../shared/dto/page-query.dto.ts";
import { getAuthUser } from "../../shared/utils/request.ts";
import { PrinterParamsDto } from "../printers/printers.dto.ts";
import {
  PrintJobInputDto,
  PrintJobParamsDto,
  PrintJobStatusInputDto,
  ReceivedJobListQueryDto,
  toPrintJobResponse,
} from "./print-jobs.dto.ts";
import type { PrintJobsService } from "./print-jobs.service.ts";

export class PrintJobsController {
  private readonly printJobsService: PrintJobsService;

  constructor(printJobsService: PrintJobsService) {
    this.printJobsService = printJobsService;
  }

  create = async (req: Request, res: Response): Promise<void> => {
    const { id } = PrinterParamsDto.parse(req.params);
    const input = PrintJobInputDto.parse(req.body);
    const job = await this.printJobsService.create(id, getAuthUser(req), input);
    res.status(HTTP_STATUS.CREATED).json(toPrintJobResponse(job));
  };

  listMine = async (req: Request, res: Response): Promise<void> => {
    const page = PageQueryDto.parse(req.query);
    const result = await this.printJobsService.listByClient(
      getAuthUser(req).id,
      page,
    );
    res
      .status(HTTP_STATUS.OK)
      .json({ ...result, data: result.data.map(toPrintJobResponse) });
  };

  listReceived = async (req: Request, res: Response): Promise<void> => {
    const { page, pageSize, sortBy, order } = ReceivedJobListQueryDto.parse(
      req.query,
    );
    const result = await this.printJobsService.listByOwner(
      getAuthUser(req).id,
      { page, pageSize },
      { sortBy, order },
    );
    res
      .status(HTTP_STATUS.OK)
      .json({ ...result, data: result.data.map(toPrintJobResponse) });
  };

  changeStatus = async (req: Request, res: Response): Promise<void> => {
    const { id } = PrintJobParamsDto.parse(req.params);
    const { status } = PrintJobStatusInputDto.parse(req.body);
    const job = await this.printJobsService.changeStatus(
      id,
      getAuthUser(req),
      status,
    );
    res.status(HTTP_STATUS.OK).json(toPrintJobResponse(job));
  };

  remove = async (req: Request, res: Response): Promise<void> => {
    const { id } = PrintJobParamsDto.parse(req.params);
    await this.printJobsService.remove(id, getAuthUser(req));
    res.status(HTTP_STATUS.NO_CONTENT).end();
  };
}

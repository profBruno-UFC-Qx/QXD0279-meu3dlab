import type { Request, Response } from 'express'
import { HTTP_STATUS } from '../../shared/constants/http-status.ts'
import { PrinterListQueryDto, toPrinterResponse } from './printers.dto.ts'
import type { PrintersService } from './printers.service.ts'

export class PrintersController {
  private readonly printersService: PrintersService

  constructor(printersService: PrintersService) {
    this.printersService = printersService
  }

  list = async (req: Request, res: Response): Promise<void> => {
    const { page, pageSize, ...filter } = PrinterListQueryDto.parse(req.query)
    const result = await this.printersService.list(filter, { page, pageSize })
    res.status(HTTP_STATUS.OK).json({ ...result, data: result.data.map(toPrinterResponse) })
  }
}

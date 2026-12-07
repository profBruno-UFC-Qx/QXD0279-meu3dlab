import { HTTP_STATUS } from "../constants/http-status.ts";
import { AppError } from "./app-error.ts";

export class ForbiddenError extends AppError {
  constructor(message: string = "Access denied") {
    super(message, HTTP_STATUS.FORBIDDEN);
  }
}

import { HTTP_STATUS } from "../constants/http-status.ts";
import { AppError } from "./app-error.ts";

export class NotFoundError extends AppError {
  constructor(message: string = "Resource not found") {
    super(message, HTTP_STATUS.NOT_FOUND);
  }
}

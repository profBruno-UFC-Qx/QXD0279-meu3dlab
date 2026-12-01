import { HTTP_STATUS } from "../constants/http-status.ts";
import { AppError } from "./app-error.ts";

export class ConflictError extends AppError {
  constructor(message: string = "Resource already exists") {
    super(message, HTTP_STATUS.CONFLICT);
  }
}

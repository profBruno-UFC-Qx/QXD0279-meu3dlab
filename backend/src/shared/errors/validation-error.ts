import { HTTP_STATUS } from "../constants/http-status.ts";
import { AppError } from "./app-error.ts";

export class ValidationError extends AppError {
  constructor(message: string = "Invalid request") {
    super(message, HTTP_STATUS.BAD_REQUEST);
  }
}

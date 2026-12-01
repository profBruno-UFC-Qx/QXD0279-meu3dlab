import { HTTP_STATUS } from "../constants/http-status.ts";
import { AppError } from "./app-error.ts";

export class UnauthorizedError extends AppError {
  constructor(message: string = "Authentication required") {
    super(message, HTTP_STATUS.UNAUTHORIZED);
  }
}

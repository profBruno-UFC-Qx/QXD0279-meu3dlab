import type {
  ErrorRequestHandler,
  NextFunction,
  Request,
  Response,
} from "express";
import { ZodError } from "zod";
import { HTTP_STATUS } from "../constants/http-status.ts";
import { AppError } from "../errors/index.ts";

/** Last middleware: turns thrown errors into `{ message }` JSON responses. */
export const errorHandler: ErrorRequestHandler = (
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  if (err instanceof ZodError) {
    res
      .status(HTTP_STATUS.BAD_REQUEST)
      .json({ message: "Invalid request", issues: err.issues });
    return;
  }

  if (err instanceof AppError) {
    res.status(err.statusCode).json({ message: err.message });
    return;
  }

  // Malformed JSON body (thrown by express.json()).
  if (err instanceof SyntaxError && "body" in err) {
    res
      .status(HTTP_STATUS.BAD_REQUEST)
      .json({ message: "Malformed JSON body" });
    return;
  }

  req.log.error({ err }, "Unhandled error");
  res
    .status(HTTP_STATUS.INTERNAL_SERVER_ERROR)
    .json({ message: "Internal server error" });
};

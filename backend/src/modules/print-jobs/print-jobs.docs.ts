import type { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import { BEARER_AUTH, errorResponse } from "../../shared/docs/registry.ts";
import { PageQueryDto } from "../../shared/dto/page-query.dto.ts";
import { PrinterParamsDto } from "../printers/printers.dto.ts";
import {
  PaginatedPrintJobsResponseDto,
  PrintJobInputDto,
  PrintJobParamsDto,
  PrintJobResponseDto,
  PrintJobStatusInputDto,
  ReceivedJobListQueryDto,
} from "./print-jobs.dto.ts";

export function registerPrintJobsDocs(registry: OpenAPIRegistry): void {
  registry.registerPath({
    method: "post",
    path: "/printers/{id}/jobs",
    tags: ["Print jobs"],
    summary: "Request a print job on someone else's printer; starts as pending",
    security: [{ [BEARER_AUTH]: [] }],
    request: {
      params: PrinterParamsDto,
      body: { content: { "application/json": { schema: PrintJobInputDto } } },
    },
    responses: {
      201: {
        description: "The created print job",
        content: { "application/json": { schema: PrintJobResponseDto } },
      },
      400: errorResponse("Invalid id or body"),
      401: errorResponse("Not authenticated"),
      403: errorResponse("The printer belongs to the user"),
      404: errorResponse("Printer not found"),
      409: errorResponse("The printer is not available"),
    },
  });

  registry.registerPath({
    method: "get",
    path: "/me/jobs",
    tags: ["Print jobs"],
    summary: "List the print jobs the logged-in user requested, newest first",
    security: [{ [BEARER_AUTH]: [] }],
    request: { query: PageQueryDto },
    responses: {
      200: {
        description: "Paginated print jobs",
        content: {
          "application/json": { schema: PaginatedPrintJobsResponseDto },
        },
      },
      400: errorResponse("Invalid query"),
      401: errorResponse("Not authenticated"),
    },
  });

  registry.registerPath({
    method: "get",
    path: "/me/received-jobs",
    tags: ["Print jobs"],
    summary:
      "List the print jobs of all the logged-in user's printers, by printer and latest update by default",
    security: [{ [BEARER_AUTH]: [] }],
    request: { query: ReceivedJobListQueryDto },
    responses: {
      200: {
        description: "Paginated print jobs",
        content: {
          "application/json": { schema: PaginatedPrintJobsResponseDto },
        },
      },
      400: errorResponse("Invalid query"),
      401: errorResponse("Not authenticated"),
    },
  });

  registry.registerPath({
    method: "patch",
    path: "/jobs/{id}/status",
    tags: ["Print jobs"],
    summary: "Change the status of a print job",
    description:
      "Owner: pending → accepted or rejected; accepted → printing or canceled_by_owner; " +
      "printing → done or canceled_by_owner. Client: accepted → canceled_by_client. " +
      "The printer is unavailable while the job is printing.",
    security: [{ [BEARER_AUTH]: [] }],
    request: {
      params: PrintJobParamsDto,
      body: {
        content: { "application/json": { schema: PrintJobStatusInputDto } },
      },
    },
    responses: {
      200: {
        description: "The updated print job",
        content: { "application/json": { schema: PrintJobResponseDto } },
      },
      400: errorResponse("Invalid id or body"),
      401: errorResponse("Not authenticated"),
      403: errorResponse("The user can't make this change"),
      404: errorResponse("Print job not found"),
      409: errorResponse(
        "The job can't take this status, or the printer is printing another job",
      ),
    },
  });

  registry.registerPath({
    method: "delete",
    path: "/jobs/{id}",
    tags: ["Print jobs"],
    summary: "Delete a pending print job (client only)",
    security: [{ [BEARER_AUTH]: [] }],
    request: { params: PrintJobParamsDto },
    responses: {
      204: { description: "Print job deleted" },
      400: errorResponse("Invalid id"),
      401: errorResponse("Not authenticated"),
      403: errorResponse("Not the client"),
      404: errorResponse("Print job not found"),
      409: errorResponse("The job is no longer pending"),
    },
  });
}

import type { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import { BEARER_AUTH, errorResponse } from "../../shared/docs/registry.ts";
import {
  MyPrinterListQueryDto,
  PaginatedPrintersResponseDto,
  PrinterInputDto,
  PrinterListQueryDto,
  PrinterParamsDto,
  PrinterResponseDto,
} from "./printers.dto.ts";

export function registerPrintersDocs(registry: OpenAPIRegistry): void {
  registry.registerPath({
    method: "get",
    path: "/printers",
    tags: ["Printers"],
    summary:
      "List printers (public), with search, availability filter and sorting",
    request: { query: PrinterListQueryDto },
    responses: {
      200: {
        description: "Paginated printers",
        content: {
          "application/json": { schema: PaginatedPrintersResponseDto },
        },
      },
      400: errorResponse("Invalid query"),
    },
  });

  registry.registerPath({
    method: "get",
    path: "/printers/{id}",
    tags: ["Printers"],
    summary: "Get a printer by id (public)",
    request: { params: PrinterParamsDto },
    responses: {
      200: {
        description: "The printer",
        content: { "application/json": { schema: PrinterResponseDto } },
      },
      400: errorResponse("Invalid id"),
      404: errorResponse("Printer not found"),
    },
  });

  registry.registerPath({
    method: "get",
    path: "/me/printers",
    tags: ["Printers"],
    summary: "List the logged-in user's printers, newest first by default",
    security: [{ [BEARER_AUTH]: [] }],
    request: { query: MyPrinterListQueryDto },
    responses: {
      200: {
        description: "Paginated printers of the user",
        content: {
          "application/json": { schema: PaginatedPrintersResponseDto },
        },
      },
      400: errorResponse("Invalid query"),
      401: errorResponse("Not authenticated"),
    },
  });

  registry.registerPath({
    method: "post",
    path: "/printers",
    tags: ["Printers"],
    summary: "Create a printer owned by the logged-in user",
    security: [{ [BEARER_AUTH]: [] }],
    request: {
      body: { content: { "application/json": { schema: PrinterInputDto } } },
    },
    responses: {
      201: {
        description: "The created printer",
        content: { "application/json": { schema: PrinterResponseDto } },
      },
      400: errorResponse("Invalid body"),
      401: errorResponse("Not authenticated"),
      409: errorResponse("The user already has a printer with this name"),
    },
  });

  registry.registerPath({
    method: "put",
    path: "/printers/{id}",
    tags: ["Printers"],
    summary: "Replace a printer (owner only)",
    security: [{ [BEARER_AUTH]: [] }],
    request: {
      params: PrinterParamsDto,
      body: { content: { "application/json": { schema: PrinterInputDto } } },
    },
    responses: {
      200: {
        description: "The updated printer",
        content: { "application/json": { schema: PrinterResponseDto } },
      },
      400: errorResponse("Invalid id or body"),
      401: errorResponse("Not authenticated"),
      403: errorResponse("Not the owner"),
      404: errorResponse("Printer not found"),
      409: errorResponse(
        "The user already has a printer with this name, or it is printing and can't become available",
      ),
    },
  });

  registry.registerPath({
    method: "delete",
    path: "/printers/{id}",
    tags: ["Printers"],
    summary:
      "Delete a printer (owner only); it is soft-deleted and disappears from every listing",
    security: [{ [BEARER_AUTH]: [] }],
    request: { params: PrinterParamsDto },
    responses: {
      204: { description: "Printer deleted" },
      400: errorResponse("Invalid id"),
      401: errorResponse("Not authenticated"),
      403: errorResponse("Not the owner"),
      404: errorResponse("Printer not found"),
      409: errorResponse("The printer has pending, accepted or printing jobs"),
    },
  });
}

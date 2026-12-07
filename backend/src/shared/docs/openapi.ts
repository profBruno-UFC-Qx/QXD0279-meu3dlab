import { OpenApiGeneratorV31 } from "@asteasolutions/zod-to-openapi";
import { registerAuthDocs } from "../../modules/auth/auth.docs.ts";
import { registerDashboardDocs } from "../../modules/dashboard/dashboard.docs.ts";
import { registerPrintJobsDocs } from "../../modules/print-jobs/print-jobs.docs.ts";
import { registerPrintersDocs } from "../../modules/printers/printers.docs.ts";
import { registerUsersDocs } from "../../modules/users/users.docs.ts";
import { createRegistry } from "./registry.ts";

export type OpenApiDocument = ReturnType<
  OpenApiGeneratorV31["generateDocument"]
>;

/** Builds the OpenAPI document from every module's `*.docs.ts`. */
export function buildOpenApiDocument(): OpenApiDocument {
  const registry = createRegistry();

  registerAuthDocs(registry);
  registerUsersDocs(registry);
  registerPrintersDocs(registry);
  registerPrintJobsDocs(registry);
  registerDashboardDocs(registry);

  return new OpenApiGeneratorV31(registry.definitions).generateDocument({
    openapi: "3.1.0",
    info: { title: "Meu 3D Lab API", version: "1.0.0" },
  });
}

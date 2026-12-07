import { extendZodWithOpenApi } from "@asteasolutions/zod-to-openapi";
import { z } from "zod";

// Adds `.openapi()` to every Zod schema. DTOs import `z` from here.
extendZodWithOpenApi(z);

export { z };

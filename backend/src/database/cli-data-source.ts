// Entry used only by the TypeORM CLI (`npm run typeorm`, `npm run migration:*`).
import "dotenv/config";
import { parseEnv } from "../shared/config/env.ts";
import { createDataSource } from "./data-source.ts";

export default createDataSource(parseEnv(process.env));

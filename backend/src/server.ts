import "dotenv/config";
import { createApp } from "./app.ts";
import { buildContainer, createRepositories } from "./container.ts";
import { createDataSource } from "./database/data-source.ts";
import { parseEnv } from "./shared/config/env.ts";

async function main(): Promise<void> {
  const env = parseEnv(process.env);
  const dataSource = await createDataSource(env).initialize();

  const container = buildContainer(env, createRepositories(dataSource));
  const { logger } = container;
  const app = createApp(container);

  app.listen(env.PORT, (): void => {
    logger.info(`API listening on http://localhost:${env.PORT}`);
    if (env.NODE_ENV !== "production") {
      logger.info(`Docs on http://localhost:${env.PORT}/docs`);
    }
  });
}

// Env parsing or the database can fail before the logger exists.
main().catch((error: unknown): void => {
  console.error(error);
  process.exit(1);
});

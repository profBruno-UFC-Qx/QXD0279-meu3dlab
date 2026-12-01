import 'dotenv/config'
import { createApp } from './app.ts'
import { buildContainer, createRepositories } from './container.ts'
import { createDataSource } from './database/data-source.ts'
import { parseEnv } from './shared/config/env.ts'

async function main(): Promise<void> {
  const env = parseEnv(process.env)
  const dataSource = await createDataSource(env).initialize()

  const app = createApp(buildContainer(env, createRepositories(dataSource)))

  app.listen(env.PORT, (): void => {
    console.log(`API listening on http://localhost:${env.PORT}`)
    if (env.NODE_ENV !== 'production') {
      console.log(`Docs on http://localhost:${env.PORT}/docs`)
    }
  })
}

main().catch((error: unknown): void => {
  console.error(error)
  process.exit(1)
})

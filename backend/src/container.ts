import type { RequestHandler, Router } from 'express'
import type { DataSource } from 'typeorm'
import { DEV_USER_EMAILS } from './database/seeds/dev-users.ts'
import { createAuthModule } from './modules/auth/auth.module.ts'
import { UserSchema } from './modules/users/users.model.ts'
import { createUsersModule } from './modules/users/users.module.ts'
import { UsersRepository } from './modules/users/users.repository.ts'
import type { Env } from './shared/config/env.ts'
import { createAuthenticate } from './shared/middlewares/authenticate.ts'
import { JwtService } from './shared/utils/jwt.ts'
import { PasswordHasher } from './shared/utils/password.ts'

export type Repositories = {
  usersRepository: UsersRepository
}

export type Container = {
  env: Env
  routers: Router[]
}

/** Builds the TypeORM-backed repositories. Tests skip this and pass fakes to `buildContainer`. */
export function createRepositories(dataSource: DataSource): Repositories {
  return {
    usersRepository: new UsersRepository(dataSource.getRepository(UserSchema)),
  }
}

/** Composition root: the only place (with `*.module.ts`) that instantiates classes. */
export function buildContainer(env: Env, repositories: Repositories): Container {
  const jwtService = new JwtService(env.JWT_SECRET, env.JWT_EXPIRES_IN)
  const passwordHasher = new PasswordHasher()
  const authenticate: RequestHandler = createAuthenticate(jwtService)

  const auth = createAuthModule({
    usersRepository: repositories.usersRepository,
    passwordHasher,
    jwtService,
    authenticate,
    // Dev users (see `npm run seed`) can never log in in production.
    blockedLoginEmails: env.NODE_ENV === 'production' ? DEV_USER_EMAILS : [],
  })
  const users = createUsersModule({ usersRepository: repositories.usersRepository, authenticate })

  return { env, routers: [auth.router, users.router] }
}

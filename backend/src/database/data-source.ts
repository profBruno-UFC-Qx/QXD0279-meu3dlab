import { DataSource } from 'typeorm'
import { UserSchema } from '../modules/users/users.model.ts'
import type { Env } from '../shared/config/env.ts'
import { CreateUsers1764532800000 } from './migrations/1764532800000-CreateUsers.ts'

export function createDataSource(env: Env): DataSource {
  return new DataSource({
    type: 'postgres',
    url: env.DATABASE_URL,
    // Supabase requires TLS.
    ssl: env.DATABASE_URL.includes('localhost') ? false : { rejectUnauthorized: false },
    entities: [UserSchema],
    migrations: [CreateUsers1764532800000],
    synchronize: false,
    logging: env.NODE_ENV === 'development' ? ['error', 'migration'] : ['error'],
  })
}

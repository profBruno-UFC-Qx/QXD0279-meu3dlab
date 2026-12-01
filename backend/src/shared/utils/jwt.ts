import jwt, { type SignOptions } from 'jsonwebtoken'
import { z } from 'zod'
import { ROLES } from '../constants/roles.ts'
import { UnauthorizedError } from '../errors/index.ts'
import type { AuthUser } from '../types/auth-user.ts'

const payloadSchema = z.object({
  sub: z.coerce.number().int().positive(),
  role: z.enum(ROLES),
})

export class JwtService {
  private readonly secret: string
  private readonly expiresIn: SignOptions['expiresIn']

  constructor(secret: string, expiresIn: string) {
    this.secret = secret
    this.expiresIn = expiresIn as SignOptions['expiresIn']
  }

  sign(user: AuthUser): string {
    return jwt.sign({ role: user.role }, this.secret, {
      subject: String(user.id),
      expiresIn: this.expiresIn,
    })
  }

  /** Returns the user encoded in the token. Throws `UnauthorizedError` when it is invalid or expired. */
  verify(token: string): AuthUser {
    try {
      const payload = payloadSchema.parse(jwt.verify(token, this.secret))
      return { id: payload.sub, role: payload.role }
    } catch {
      throw new UnauthorizedError('Invalid or expired token')
    }
  }
}

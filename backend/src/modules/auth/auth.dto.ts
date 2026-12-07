import { z } from "../../shared/docs/zod.ts";
import { UserResponseDto } from "../users/users.dto.ts";

/** Formatting people type in a phone: spaces, parentheses, dots and dashes. */
const PHONE_FORMATTING = /[\s().-]/g;

export const RegisterDto = z
  .object({
    username: z.string().trim().min(3).max(50),
    email: z.email().trim().toLowerCase(),
    phone: z
      .string()
      .overwrite((value: string): string => value.replace(PHONE_FORMATTING, ""))
      .regex(/^\d{10,11}$/, "Must have 10 or 11 digits, with the area code")
      .openapi({ example: "85912345678" }),
    password: z.string().min(6).max(72),
  })
  .openapi("RegisterInput");

export type RegisterInput = z.infer<typeof RegisterDto>;

export const LoginDto = z
  .object({
    email: z.email().trim().toLowerCase(),
    password: z.string().min(1),
  })
  .openapi("LoginInput");

export type LoginInput = z.infer<typeof LoginDto>;

export const AuthResponseDto = z
  .object({
    token: z.string(),
    user: UserResponseDto,
  })
  .openapi("AuthResponse");

export type AuthResponse = z.infer<typeof AuthResponseDto>;

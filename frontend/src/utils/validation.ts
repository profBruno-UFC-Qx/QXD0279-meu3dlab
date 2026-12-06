import type { ValidationRule } from "quasar";
import { translate as t } from "@/i18n";

export const required: ValidationRule = (val) =>
  (val !== null && val !== undefined && val !== "") || t("validation.required");

/** Like `required`, but spaces alone don't count. */
export const notBlank: ValidationRule = (val) =>
  (typeof val === "string" && val.trim() !== "") || t("validation.required");

export const minValue =
  (limit: number): ValidationRule =>
  (val) =>
    Number(val) >= limit || t("validation.minValue", { limit });

export const minLength =
  (limit: number): ValidationRule =>
  (val) =>
    (typeof val === "string" && val.length >= limit) ||
    t("validation.minLength", { limit });

/** Accepts an empty value; add `required` when the field is mandatory. */
export const maxLength =
  (limit: number): ValidationRule =>
  (val) =>
    val === null ||
    val === undefined ||
    (typeof val === "string" && val.length <= limit) ||
    t("validation.maxLength", { limit });

export const email: ValidationRule = (val) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val) || t("validation.email");

/** Brazilian phone with area code: 10 or 11 digits, formatted or not. */
export const phone: ValidationRule = (val) =>
  /^\d{10,11}$/.test(String(val ?? "").replace(/\D/g, "")) ||
  t("validation.phone");

/** True for an absolute http(s) URL. */
export function isHttpUrl(value: unknown): boolean {
  try {
    const { protocol } = new URL(String(value));
    return protocol === "http:" || protocol === "https:";
  } catch {
    return false;
  }
}

/** Accepts an empty value (optional field) or an absolute http(s) URL. */
export const url: ValidationRule = (val) =>
  val === null ||
  val === undefined ||
  val === "" ||
  isHttpUrl(val) ||
  t("validation.url");

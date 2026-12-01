import type { ValidationRule } from 'quasar'
import { translate as t } from '@/i18n'

export const required: ValidationRule = (val) =>
  (val !== null && val !== undefined && val !== '') || t('validation.required')

export const minValue =
  (limit: number): ValidationRule =>
  (val) =>
    Number(val) >= limit || t('validation.minValue', { limit })

export const minLength =
  (limit: number): ValidationRule =>
  (val) =>
    (typeof val === 'string' && val.length >= limit) || t('validation.minLength', { limit })

export const maxLength =
  (limit: number): ValidationRule =>
  (val) =>
    (typeof val === 'string' && val.length <= limit) || t('validation.maxLength', { limit })

export const email: ValidationRule = (val) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val) || t('validation.email')

/** Accepts an empty value (optional field) or an absolute http(s) URL. */
export const url: ValidationRule = (val) => {
  if (val === null || val === undefined || val === '') return true
  try {
    const { protocol } = new URL(String(val))
    return protocol === 'http:' || protocol === 'https:' || t('validation.url')
  } catch {
    return t('validation.url')
  }
}

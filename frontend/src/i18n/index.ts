import { createI18n, useI18n } from "vue-i18n";
import { Lang } from "quasar";
import quasarPtBR from "quasar/lang/pt-BR";
import quasarEnUS from "quasar/lang/en-US";
import config from "./config.json";
import ptBR from "./locales/pt-BR.json";
import enUSJson from "./locales/en-US.json";

/** pt-BR is the source of truth: every other locale must have the same keys. */
export type MessageSchema = typeof ptBR;

// Typed against the schema, so a missing key in en-US fails the type-check.
const enUS: MessageSchema = enUSJson;

const messages = {
  "pt-BR": ptBR,
  "en-US": enUS,
};

export type Locale = keyof typeof messages;

/** Every dotted path to a string in pt-BR.json, e.g. `'nav.printers'`. */
type MessagePaths<T> = {
  [K in keyof T & string]: T[K] extends string
    ? K
    : `${K}.${MessagePaths<T[K]>}`;
}[keyof T & string];

export type MessageKey = MessagePaths<MessageSchema>;

/** Named interpolation values, e.g. `{ limit: 3 }` for `"... {limit} ..."`. */
export type MessageParams = Record<string, string | number>;

export type Translate = (key: MessageKey, params?: MessageParams) => string;

/** Quasar's own strings (q-table, dialogs, date pickers…) for each locale. */
const quasarLanguages = {
  "pt-BR": quasarPtBR,
  "en-US": quasarEnUS,
} satisfies Record<Locale, unknown>;

const STORAGE_KEY = "locale";

function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && value in messages;
}

/** Locales enabled in `config.json` (and that have a messages file). */
export const availableLocales: Locale[] =
  config.availableLocales.filter(isLocale);

const defaultLocale: Locale = isLocale(config.defaultLocale)
  ? config.defaultLocale
  : "pt-BR";
const fallbackLocale: Locale = isLocale(config.fallbackLocale)
  ? config.fallbackLocale
  : "pt-BR";

/** The user's saved choice if it is still available, otherwise the default from `config.json`. */
function initialLocale(): Locale {
  const saved = localStorage.getItem(STORAGE_KEY);
  return isLocale(saved) && availableLocales.includes(saved)
    ? saved
    : defaultLocale;
}

export const i18n = createI18n<[MessageSchema], Locale, false>({
  legacy: false,
  locale: initialLocale(),
  fallbackLocale,
  messages,
});

/** Switches the app language: messages, Quasar components, `<html lang>`, persisted choice. */
export function setLocale(locale: Locale): void {
  // Quasar's lang-pack type and Lang.set's parameter type disagree on `formatNumber`
  // (`(value: string)` vs `(value?: string)`), so bridge them here.
  Lang.set(quasarLanguages[locale] as Parameters<typeof Lang.set>[0]);

  i18n.global.locale.value = locale;
  document.documentElement.lang = locale;
  localStorage.setItem(STORAGE_KEY, locale);
}

/**
 * Translation function for components. Unlike vue-i18n's `t` (which accepts any string),
 * this only accepts keys that exist in pt-BR.json, so typos fail `npm run type-check`.
 */
export function useT(): Translate {
  const { t } = useI18n();
  return (key: MessageKey, params: MessageParams = {}): string =>
    t(key, params);
}

/** Same as `useT()`, for code outside components (e.g. validation rules). */
export const translate: Translate = (
  key: MessageKey,
  params: MessageParams = {},
): string => i18n.global.t(key, params);

import { es } from './locales/es';
import { en } from './locales/en';

export type Language = 'es' | 'en';
export type MessageKey = keyof typeof es;
type Values = Readonly<Record<string, string | number>>;
export const normalizeLanguage = (value: unknown): Language => value === 'en' ? 'en' : 'es';
const catalogs: Record<Language, Partial<Record<MessageKey, string>>> = { es, en };

/** Shared by React, Canvas and game text sources. Spanish is the canonical fallback. */
export function translate(language: Language, key: MessageKey, values: Values = {}): string {
  const template = catalogs[normalizeLanguage(language)][key] ?? es[key] ?? key;
  return template.replace(/\{([\w]+)\}/g, (token, name) =>
    Object.prototype.hasOwnProperty.call(values, name) ? String(values[name]) : token);
}

export const translator = (language: Language) => (key: MessageKey, values?: Values) => translate(language, key, values);
export function formatLocalizedNumber(language: Language, value: number, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(language === 'en' ? 'en-US' : 'es-ES', options).format(value);
}
export function plural(language: Language, count: number, one: MessageKey, other: MessageKey, values: Values = {}) {
  return translate(language, new Intl.PluralRules(language).select(count) === 'one' ? one : other, { ...values, count });
}

import { DEFAULT_LANGUAGE, type AppLanguage } from '../i18n/languages';

export const DEFAULT_TIME_ZONE = 'Asia/Shanghai';

export interface FormatOptions {
  /** Defaults to the language currently selected by i18next. */
  language?: AppLanguage;
  timeZone?: string;
}

const CURRENCY_SYMBOL: Record<AppLanguage, string> = {
  'zh-CN': '¥',
  'en-US': 'CN¥',
};

let resolveLanguage: () => AppLanguage = () => DEFAULT_LANGUAGE;

/** Lets the i18n layer drive formatting without creating an import cycle. */
export function setLanguageResolver(resolver: () => AppLanguage): void {
  resolveLanguage = resolver;
}

function languageOf(options: FormatOptions): AppLanguage {
  return options.language ?? resolveLanguage();
}

function groupInteger(value: number, language: AppLanguage): string {
  return new Intl.NumberFormat(language, {
    useGrouping: true,
    maximumFractionDigits: 0,
  }).format(value);
}

/**
 * Formats integer cents as a localized currency amount.
 * Integer math only: the yuan part and the cent part are split with integer
 * division so no floating point rounding can leak into the amount.
 */
export function formatMoney(cents: number, options: FormatOptions = {}): string {
  if (!Number.isSafeInteger(cents)) {
    throw new TypeError(`formatMoney expects integer cents, received ${String(cents)}`);
  }
  const language = languageOf(options);
  const negative = cents < 0;
  const absolute = Math.abs(cents);
  const major = Math.trunc(absolute / 100);
  const minor = absolute % 100;
  const amount = `${groupInteger(major, language)}.${String(minor).padStart(2, '0')}`;
  return `${negative ? '-' : ''}${CURRENCY_SYMBOL[language]}${amount}`;
}

/** Localized number with grouping; at most two fraction digits. */
export function formatNumber(value: number, options: FormatOptions = {}): string {
  if (!Number.isFinite(value)) {
    throw new TypeError(`formatNumber expects a finite number, received ${String(value)}`);
  }
  return new Intl.NumberFormat(languageOf(options), {
    useGrouping: true,
    maximumFractionDigits: 2,
  }).format(value);
}

function zonedParts(
  input: Date | string | number,
  timeZone: string,
): Record<string, string> {
  const date = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(date.getTime())) {
    throw new RangeError(`formatDate received an invalid date: ${String(input)}`);
  }
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });
  const parts: Record<string, string> = {};
  for (const part of formatter.formatToParts(date)) {
    parts[part.type] = part.value;
  }
  return parts;
}

/** Date as YYYY-MM-DD in the requested time zone (Asia/Shanghai by default). */
export function formatDate(input: Date | string | number, options: FormatOptions = {}): string {
  const parts = zonedParts(input, options.timeZone ?? DEFAULT_TIME_ZONE);
  return `${parts.year}-${parts.month}-${parts.day}`;
}

/** Date and time as YYYY-MM-DD HH:mm in the requested time zone. */
export function formatDateTime(
  input: Date | string | number,
  options: FormatOptions = {},
): string {
  const parts = zonedParts(input, options.timeZone ?? DEFAULT_TIME_ZONE);
  return `${parts.year}-${parts.month}-${parts.day} ${parts.hour}:${parts.minute}`;
}

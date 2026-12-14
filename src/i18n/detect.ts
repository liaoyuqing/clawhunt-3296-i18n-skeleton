import {
  DEFAULT_LANGUAGE,
  LANGUAGE_STORAGE_KEY,
  normalizeLanguageTag,
  type AppLanguage,
} from './languages';

export interface LanguageCandidates {
  /** Language stored on the signed-in user profile; highest priority. */
  userSetting?: string | null;
  /** localStorage-like storage. */
  storage?: Pick<Storage, 'getItem'> | null;
  /** navigator.languages, already ordered by preference. */
  navigatorLanguages?: readonly string[];
}

/**
 * Detection order: user setting -> localStorage -> browser language -> zh-CN.
 * Unsupported values fall through to the next source instead of forcing English.
 */
export function detectLanguage(candidates: LanguageCandidates = {}): AppLanguage {
  const fromUser = normalizeLanguageTag(candidates.userSetting ?? null);
  if (fromUser) return fromUser;

  const fromStorage = normalizeLanguageTag(candidates.storage?.getItem(LANGUAGE_STORAGE_KEY) ?? null);
  if (fromStorage) return fromStorage;

  for (const tag of candidates.navigatorLanguages ?? []) {
    const fromBrowser = normalizeLanguageTag(tag);
    if (fromBrowser) return fromBrowser;
  }

  return DEFAULT_LANGUAGE;
}

export function persistLanguage(
  language: AppLanguage,
  storage: Pick<Storage, 'setItem'> | null,
): void {
  storage?.setItem(LANGUAGE_STORAGE_KEY, language);
}

export function readBrowserLanguages(): readonly string[] {
  if (typeof navigator === 'undefined') return [];
  if (Array.isArray(navigator.languages) && navigator.languages.length > 0) return navigator.languages;
  return navigator.language ? [navigator.language] : [];
}

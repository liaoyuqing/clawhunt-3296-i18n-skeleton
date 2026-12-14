export const SUPPORTED_LANGUAGES = ['zh-CN', 'en-US'] as const;

export type AppLanguage = (typeof SUPPORTED_LANGUAGES)[number];

export const DEFAULT_LANGUAGE: AppLanguage = 'zh-CN';

/** Key used by the language detector; keep it identical in tests and runtime. */
export const LANGUAGE_STORAGE_KEY = 'member-space.workbench.language';

export const LANGUAGE_LABELS: Record<AppLanguage, string> = {
  'zh-CN': '简体中文',
  'en-US': 'English',
};

export function isAppLanguage(value: unknown): value is AppLanguage {
  return typeof value === 'string' && (SUPPORTED_LANGUAGES as readonly string[]).includes(value);
}

/**
 * Maps a BCP 47 tag ('zh', 'zh-CN', 'en-GB', 'en_US') onto a supported language.
 * Returns null when the tag is empty or not covered by the two shipping languages.
 */
export function normalizeLanguageTag(tag: string | null | undefined): AppLanguage | null {
  if (!tag) return null;
  const normalized = tag.trim().toLowerCase();
  if (!normalized) return null;
  if (normalized.startsWith('zh')) return 'zh-CN';
  if (normalized.startsWith('en')) return 'en-US';
  return null;
}

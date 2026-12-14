import type { AppLanguage } from './languages';

const warned = new Set<string>();

export function missingKeyLabel(namespace: string, key: string): string {
  return `${namespace}:${key}`;
}

/** Dev-only console warning; each key is reported once per page session. */
export function warnMissingKey(namespace: string, key: string, language?: AppLanguage): void {
  const label = missingKeyLabel(namespace, key);
  if (warned.has(label)) return;
  warned.add(label);
  console.warn(
    `[i18n] missing translation "${label}"` +
      (language ? ` for ${language}` : '') +
      ' — add it to src/locales/zh-CN and src/locales/en-US in the same namespace',
  );
}

export function resetMissingKeyWarnings(): void {
  warned.clear();
}

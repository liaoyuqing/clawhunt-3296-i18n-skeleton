import { useTranslation } from 'react-i18next';
import { DEFAULT_LANGUAGE, normalizeLanguageTag } from './languages';
import { warnMissingKey } from './missing-key';

export interface TProps {
  /** 'namespace:section.key' — the namespace prefix is mandatory. */
  k: string;
  values?: Record<string, string | number>;
}

type Translate = (key: string, options?: Record<string, unknown>) => string;

/**
 * Renders a translation key and, in development, replaces a missing entry with
 * the visible key name wrapped in <mark class="i18n-missing"> plus a console warning.
 * Production builds keep the key text but drop the highlight styling dependency.
 */
export function T({ k, values }: TProps) {
  const { t, i18n } = useTranslation();
  const translate = t as unknown as Translate;
  const exists = i18n.exists(k);

  if (!exists) {
    const separator = k.indexOf(':');
    const namespace = separator > 0 ? k.slice(0, separator) : 'common';
    const key = separator > 0 ? k.slice(separator + 1) : k;
    const language = normalizeLanguageTag(i18n.language) ?? DEFAULT_LANGUAGE;
    if (import.meta.env.DEV) warnMissingKey(namespace, key, language);
  }

  const text = values ? translate(k, values) : translate(k);

  if (exists) return <>{text}</>;
  return (
    <mark className="i18n-missing" data-i18n-missing={k}>
      {text}
    </mark>
  );
}

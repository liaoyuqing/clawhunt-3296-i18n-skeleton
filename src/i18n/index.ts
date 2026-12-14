import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { setLanguageResolver } from '../utils/format';
import { detectLanguage, readBrowserLanguages } from './detect';
import { DEFAULT_LANGUAGE, normalizeLanguageTag, type AppLanguage } from './languages';
import { warnMissingKey } from './missing-key';
import { SHELL_NAMESPACES, shellResources } from './resources';

function bootLanguage(): AppLanguage {
  if (typeof window === 'undefined') return DEFAULT_LANGUAGE;
  return detectLanguage({
    userSetting: window.__APP_BOOT__?.user?.language ?? null,
    storage: window.localStorage,
    navigatorLanguages: readBrowserLanguages(),
  });
}

void i18n.use(initReactI18next).init({
  resources: shellResources,
  lng: bootLanguage(),
  fallbackLng: DEFAULT_LANGUAGE,
  supportedLngs: ['zh-CN', 'en-US'],
  ns: [...SHELL_NAMESPACES],
  defaultNS: 'common',
  // Locale dictionaries are flat: "section.key" is one literal JSON key.
  keySeparator: false,
  nsSeparator: ':',
  interpolation: { escapeValue: false },
  returnNull: false,
  parseMissingKeyHandler: (key) => `⟦${key}⟧`,
  missingKeyHandler: import.meta.env.DEV
    ? (languages, namespace, key) => {
        warnMissingKey(namespace, key, normalizeLanguageTag(languages[0] ?? '') ?? undefined);
      }
    : undefined,
});

export function currentAppLanguage(): AppLanguage {
  return normalizeLanguageTag(i18n.language) ?? DEFAULT_LANGUAGE;
}

setLanguageResolver(currentAppLanguage);

export default i18n;

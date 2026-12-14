import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import i18n, { currentAppLanguage } from './index';
import { persistLanguage } from './detect';
import {
  SUPPORTED_LANGUAGES,
  isAppLanguage,
  type AppLanguage,
} from './languages';
import { syncDayjsLocale } from './tdesign';

export interface LanguageContextValue {
  language: AppLanguage;
  setLanguage: (next: AppLanguage) => void;
  availableLanguages: readonly AppLanguage[];
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

/** Keeps html lang (and the document title) in step with the active language. */
export function applyDocumentLanguage(language: AppLanguage): void {
  if (typeof document === 'undefined') return;
  document.documentElement.lang = language;
  document.documentElement.dataset.language = language;
  if (i18n.isInitialized) {
    document.title = i18n.getFixedT(language)('common:app.name');
  }
}

export interface LanguageProviderProps {
  children: ReactNode;
  initial?: AppLanguage;
}

export function LanguageProvider({ children, initial }: LanguageProviderProps) {
  const [language, setLanguageState] = useState<AppLanguage>(
    () => initial ?? currentAppLanguage(),
  );

  const setLanguage = useCallback((next: AppLanguage) => {
    if (!isAppLanguage(next)) return;
    setLanguageState(next);
    persistLanguage(next, typeof window === 'undefined' ? null : window.localStorage);
    applyDocumentLanguage(next);
    syncDayjsLocale(next);
    void i18n.changeLanguage(next);
  }, []);

  useEffect(() => {
    applyDocumentLanguage(language);
    syncDayjsLocale(language);
    if (currentAppLanguage() !== language) {
      void i18n.changeLanguage(language);
    }
  }, [language]);

  const value = useMemo<LanguageContextValue>(
    () => ({ language, setLanguage, availableLanguages: SUPPORTED_LANGUAGES }),
    [language, setLanguage],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used inside a LanguageProvider');
  }
  return context;
}

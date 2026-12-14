import { Select } from 'tdesign-react';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '../i18n/LanguageProvider';
import type { AppLanguage } from '../i18n/languages';
import { T } from '../i18n/T';

export function LanguageSwitcher() {
  const { language, setLanguage } = useLanguage();
  const { t } = useTranslation();

  const options = [
    { label: t('layout:language.zhCN'), value: 'zh-CN' },
    { label: t('layout:language.enUS'), value: 'en-US' },
  ];

  return (
    <div className="language-switcher" data-testid="language-switcher">
      <span className="language-switcher__label">
        <T k="layout:language.label" />
      </span>
      <Select
        value={language}
        options={options}
        aria-label={t('common:labels.language')}
        onChange={(value) => setLanguage(value as AppLanguage)}
      />
    </div>
  );
}

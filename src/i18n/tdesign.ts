import dayjs from 'dayjs';
import 'dayjs/locale/zh-cn';
import 'dayjs/locale/en';
import enUS from 'tdesign-react/es/locale/en_US';
import zhCN from 'tdesign-react/es/locale/zh_CN';
import type { AppLanguage } from './languages';

export const DAYJS_LOCALES: Record<AppLanguage, string> = {
  'zh-CN': 'zh-cn',
  'en-US': 'en',
};

export type TDesignGlobalConfig = Record<string, unknown>;

/** TDesign component copy for the active language (pagination, table, date pickers...). */
export function getTDesignGlobalConfig(language: AppLanguage): TDesignGlobalConfig {
  return (language === 'en-US' ? enUS : zhCN) as unknown as TDesignGlobalConfig;
}

export function syncDayjsLocale(language: AppLanguage): void {
  dayjs.locale(DAYJS_LOCALES[language]);
}

export function currentDayjsLocale(): string {
  return dayjs.locale();
}

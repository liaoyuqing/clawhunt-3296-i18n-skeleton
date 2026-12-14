import type { AppLanguage } from './languages';

import zhCommon from '../locales/zh-CN/common.json';
import zhLayout from '../locales/zh-CN/layout.json';
import zhAuth from '../locales/zh-CN/auth.json';
import zhErrors from '../locales/zh-CN/errors.json';
import zhSettings from '../locales/zh-CN/settings.json';
import enCommon from '../locales/en-US/common.json';
import enLayout from '../locales/en-US/layout.json';
import enAuth from '../locales/en-US/auth.json';
import enErrors from '../locales/en-US/errors.json';
import enSettings from '../locales/en-US/settings.json';

/** Namespaces the shell always needs; business namespaces load per route. */
export const SHELL_NAMESPACES = ['common', 'layout', 'auth', 'errors', 'settings'] as const;

export type ShellNamespace = (typeof SHELL_NAMESPACES)[number];

export type NamespaceDictionary = Record<string, string>;

export const shellResources: Record<AppLanguage, Record<ShellNamespace, NamespaceDictionary>> = {
  'zh-CN': {
    common: zhCommon,
    layout: zhLayout,
    auth: zhAuth,
    errors: zhErrors,
    settings: zhSettings,
  },
  'en-US': {
    common: enCommon,
    layout: enLayout,
    auth: enAuth,
    errors: enErrors,
    settings: enSettings,
  },
};

import { describe, expect, it } from 'vitest';
import { detectLanguage, persistLanguage } from '../src/i18n/detect';
import { LANGUAGE_STORAGE_KEY, normalizeLanguageTag } from '../src/i18n/languages';

function storageWith(value: string | null): Pick<Storage, 'getItem'> {
  return { getItem: (key: string) => (key === LANGUAGE_STORAGE_KEY ? value : null) };
}

describe('language detection order', () => {
  it('prefers the stored user setting over every other source', () => {
    expect(
      detectLanguage({
        userSetting: 'en-US',
        storage: storageWith('zh-CN'),
        navigatorLanguages: ['zh-CN'],
      }),
    ).toBe('en-US');
  });

  it('falls back to localStorage when the user setting is absent or unsupported', () => {
    expect(detectLanguage({ userSetting: null, storage: storageWith('en-US') })).toBe('en-US');
    expect(detectLanguage({ userSetting: 'de-DE', storage: storageWith('en-US') })).toBe('en-US');
  });

  it('uses the browser languages when neither user setting nor storage match', () => {
    expect(detectLanguage({ navigatorLanguages: ['fr-FR', 'en-GB'] })).toBe('en-US');
    expect(detectLanguage({ navigatorLanguages: ['zh-Hant-TW'] })).toBe('zh-CN');
  });

  it('defaults to zh-CN when nothing matches', () => {
    expect(detectLanguage({ navigatorLanguages: ['fr-FR', 'ja-JP'] })).toBe('zh-CN');
    expect(detectLanguage()).toBe('zh-CN');
  });

  it('normalizes regional and underscore tags onto the two shipping languages', () => {
    expect(normalizeLanguageTag('en_US')).toBe('en-US');
    expect(normalizeLanguageTag('EN-gb')).toBe('en-US');
    expect(normalizeLanguageTag('zh-Hans-CN')).toBe('zh-CN');
    expect(normalizeLanguageTag('ko-KR')).toBeNull();
    expect(normalizeLanguageTag('')).toBeNull();
  });

  it('persists the chosen language under the documented storage key', () => {
    const writes: Array<[string, string]> = [];
    persistLanguage('en-US', { setItem: (key, value) => writes.push([key, value]) });
    expect(writes).toEqual([[LANGUAGE_STORAGE_KEY, 'en-US']]);
  });
});

import { beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { ConfigProvider } from 'tdesign-react';
import i18n from '../src/i18n';
import { LanguageProvider, useLanguage } from '../src/i18n/LanguageProvider';
import { currentDayjsLocale, getTDesignGlobalConfig, syncDayjsLocale } from '../src/i18n/tdesign';
import { T } from '../src/i18n/T';
import { LANGUAGE_STORAGE_KEY } from '../src/i18n/languages';
import { WorkbenchPage } from '../src/pages/WorkbenchPage';

/** Drives the same setLanguage entry point the LanguageSwitcher calls. */
function LanguageProbe() {
  const { language, setLanguage, availableLanguages } = useLanguage();
  return (
    <div>
      <span data-testid="active-language">{language}</span>
      <span data-testid="available-languages">{availableLanguages.join(',')}</span>
      <button type="button" data-testid="to-en" onClick={() => setLanguage('en-US')}>
        to-en
      </button>
      <button type="button" data-testid="to-zh" onClick={() => setLanguage('zh-CN')}>
        to-zh
      </button>
      <p data-testid="tagline">
        <T k="common:app.tagline" />
      </p>
    </div>
  );
}

describe('html lang follows the selected language (AC4)', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('zh-CN');
  });

  it('sets lang="zh-CN" by default and switches to lang="en-US"', async () => {
    render(
      <LanguageProvider initial="zh-CN">
        <LanguageProbe />
      </LanguageProvider>,
    );

    expect(screen.getByTestId('active-language')).toHaveTextContent('zh-CN');
    expect(screen.getByTestId('available-languages')).toHaveTextContent('zh-CN,en-US');
    expect(document.documentElement.lang).toBe('zh-CN');
    expect(document.documentElement.dataset.language).toBe('zh-CN');
    expect(document.title).toBe('会员空间平台');
    expect(currentDayjsLocale()).toBe('zh-cn');
    expect(screen.getByTestId('tagline')).toHaveTextContent('产业资源连接');

    fireEvent.click(screen.getByTestId('to-en'));

    await waitFor(() => expect(document.documentElement.lang).toBe('en-US'));
    expect(screen.getByTestId('active-language')).toHaveTextContent('en-US');
    expect(document.documentElement.dataset.language).toBe('en-US');
    expect(document.title).toBe('Member Space Platform');
    expect(currentDayjsLocale()).toBe('en');
    expect(window.localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('en-US');
    await waitFor(() =>
      expect(screen.getByTestId('tagline')).toHaveTextContent('unified workbench shell'),
    );

    fireEvent.click(screen.getByTestId('to-zh'));

    await waitFor(() => expect(document.documentElement.lang).toBe('zh-CN'));
    expect(window.localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('zh-CN');
  });

  it('syncs the dayjs locale together with html lang', () => {
    syncDayjsLocale('en-US');
    expect(currentDayjsLocale()).toBe('en');
    syncDayjsLocale('zh-CN');
    expect(currentDayjsLocale()).toBe('zh-cn');
  });

  it('honours the persisted language when no initial value is passed', async () => {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, 'en-US');
    await i18n.changeLanguage('en-US');
    render(
      <LanguageProvider>
        <LanguageProbe />
      </LanguageProvider>,
    );
    await waitFor(() => expect(document.documentElement.lang).toBe('en-US'));
  });
});

describe('TDesign component copy follows the language (AC2)', () => {
  async function renderWorkbench(language: 'zh-CN' | 'en-US'): Promise<HTMLElement> {
    await i18n.changeLanguage(language);
    render(
      <LanguageProvider initial={language}>
        <ConfigProvider globalConfig={getTDesignGlobalConfig(language)}>
          <WorkbenchPage />
        </ConfigProvider>
      </LanguageProvider>,
    );
    const card = await screen.findByTestId('pagination-card');
    await waitFor(() => expect(card.textContent ?? '').toContain('137'));
    return card;
  }

  it('renders the Chinese pagination bundle in zh-CN', async () => {
    const card = await renderWorkbench('zh-CN');
    expect(card.textContent ?? '').toContain('共 137 条数据');
    expect(card.textContent ?? '').toContain('条/页');
  });

  it('renders the English pagination bundle in en-US', async () => {
    const card = await renderWorkbench('en-US');
    await waitFor(() => expect(card.textContent ?? '').toContain('137 items'));
    expect(card.textContent ?? '').toContain('/ page');
  });
});

describe('missing key rendering', () => {
  it('marks a missing entry and warns in development', () => {
    const warnings: string[] = [];
    const original = console.warn;
    console.warn = (...args: unknown[]) => {
      warnings.push(args.map(String).join(' '));
    };
    try {
      const { container } = render(<T k="common:workbench.section.notShipped" />);
      const mark = container.querySelector('mark.i18n-missing');
      expect(mark).not.toBeNull();
      expect(mark?.getAttribute('data-i18n-missing')).toBe('common:workbench.section.notShipped');
      expect(warnings.join('\n')).toContain('common:workbench.section.notShipped');
    } finally {
      console.warn = original;
    }
  });
});

import { afterEach, describe, expect, it } from 'vitest';
import { setLanguageResolver } from '../src/utils/format';
import {
  DEFAULT_TIME_ZONE,
  formatDate,
  formatDateTime,
  formatMoney,
  formatNumber,
} from '../src/utils/format';

afterEach(() => {
  setLanguageResolver(() => 'zh-CN');
});

describe('formatMoney', () => {
  it('renders 123456 cents as ¥1,234.56 under zh-CN', () => {
    setLanguageResolver(() => 'zh-CN');
    expect(formatMoney(123456)).toBe('¥1,234.56');
    // Guard the currency sign itself: U+00A5 YEN SIGN, not the fullwidth U+FFE5.
    expect(formatMoney(123456).charCodeAt(0)).toBe(0x00a5);
  });

  it('keeps the cent value exact for every amount from 0 to 2000 cents', () => {
    setLanguageResolver(() => 'zh-CN');
    for (let cents = 0; cents <= 2000; cents += 1) {
      const digits = formatMoney(cents).replace(/[^0-9]/g, '');
      expect(Number(digits)).toBe(cents);
    }
  });

  it('renders the same amount as CN¥1,234.56 under en-US', () => {
    setLanguageResolver(() => 'en-US');
    expect(formatMoney(123456)).toBe('CN¥1,234.56');
  });

  it('keeps two fraction digits and pads the cent part', () => {
    setLanguageResolver(() => 'zh-CN');
    expect(formatMoney(0)).toBe('¥0.00');
    expect(formatMoney(7)).toBe('¥0.07');
    expect(formatMoney(100)).toBe('¥1.00');
    expect(formatMoney(1234)).toBe('¥12.34');
    expect(formatMoney(128_640_000)).toBe('¥1,286,400.00');
  });

  it('renders negative amounts with a leading minus sign', () => {
    setLanguageResolver(() => 'zh-CN');
    expect(formatMoney(-123456)).toBe('-¥1,234.56');
  });

  it('rejects non-integer and unsafe cents instead of rounding silently', () => {
    expect(() => formatMoney(12.5)).toThrow(TypeError);
    expect(() => formatMoney(Number.NaN)).toThrow(TypeError);
    expect(() => formatMoney(Number.MAX_SAFE_INTEGER + 2)).toThrow(TypeError);
  });
});

describe('date and time formatting', () => {
  it('formats dates in Asia/Shanghai regardless of the host time zone', () => {
    expect(DEFAULT_TIME_ZONE).toBe('Asia/Shanghai');
    // 2026-03-05T16:40Z is 2026-03-06 00:40 in Asia/Shanghai.
    expect(formatDate(Date.UTC(2026, 2, 5, 16, 40))).toBe('2026-03-06');
    expect(formatDate(Date.UTC(2026, 2, 5, 2, 15))).toBe('2026-03-05');
  });

  it('formats date and time with a 24 hour clock', () => {
    expect(formatDateTime(Date.UTC(2026, 2, 5, 2, 15))).toBe('2026-03-05 10:15');
    expect(formatDateTime(new Date(Date.UTC(2026, 2, 5, 16, 40)))).toBe('2026-03-06 00:40');
    expect(formatDateTime('2026-03-05T02:15:00Z')).toBe('2026-03-05 10:15');
  });

  it('rejects invalid dates', () => {
    expect(() => formatDate('not-a-date')).toThrow(RangeError);
  });
});

describe('formatNumber', () => {
  it('groups thousands and keeps at most two fraction digits', () => {
    expect(formatNumber(1234567.891, { language: 'zh-CN' })).toBe('1,234,567.89');
    expect(formatNumber(128640000, { language: 'en-US' })).toBe('128,640,000');
  });

  it('rejects non-finite input', () => {
    expect(() => formatNumber(Number.POSITIVE_INFINITY)).toThrow(TypeError);
  });
});

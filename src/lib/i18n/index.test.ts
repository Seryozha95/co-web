import { describe, expect, it } from 'vitest';
import { formatCurrency, formatPercent, resolveLocale, t } from './index';

describe('i18n', () => {
	it('interpolates placeholders', () => {
		expect(t('en', 'blog.readingTime', { minutes: 5 })).toBe('5 min read');
		expect(t('de', 'blog.readingTime', { minutes: 5 })).toContain('5');
	});

	it('resolves locales safely', () => {
		expect(resolveLocale('de')).toBe('de');
		expect(resolveLocale('fr')).toBe('en');
	});

	it('formats currency and percent with Intl', () => {
		expect(formatCurrency('en', 1200)).toContain('1');
		expect(formatPercent('en', 0.125)).toContain('%');
	});
});

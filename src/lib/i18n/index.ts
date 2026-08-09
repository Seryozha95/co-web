import type { Locale } from '$lib/schemas/common';
import en from './dictionaries/en.json';
import de from './dictionaries/de.json';

const dictionaries: Record<Locale, Record<string, string>> = { en, de };

export function isLocale(value: string | undefined): value is Locale {
	return value === 'en' || value === 'de';
}

export function resolveLocale(value: string | undefined): Locale {
	return isLocale(value) ? value : 'en';
}

export function t(locale: Locale, key: string, params?: Record<string, string | number>): string {
	const dict = dictionaries[locale] ?? dictionaries.en;
	let value = dict[key] ?? dictionaries.en[key] ?? key;
	if (params) {
		for (const [k, v] of Object.entries(params)) {
			value = value.replaceAll(`{${k}}`, String(v));
		}
	}
	return value;
}

export function formatDate(locale: Locale, iso: string): string {
	return new Intl.DateTimeFormat(locale === 'de' ? 'de-DE' : 'en-US', {
		year: 'numeric',
		month: 'short',
		day: 'numeric'
	}).format(new Date(iso));
}

export function formatCurrency(locale: Locale, amount: number): string {
	return new Intl.NumberFormat(locale === 'de' ? 'de-DE' : 'en-US', {
		style: 'currency',
		currency: 'USD',
		maximumFractionDigits: 0
	}).format(amount);
}

export function formatPercent(locale: Locale, ratio: number): string {
	return new Intl.NumberFormat(locale === 'de' ? 'de-DE' : 'en-US', {
		style: 'percent',
		maximumFractionDigits: 2
	}).format(ratio);
}

export function alternateLanguages(pathWithoutLocale: string) {
	const clean = pathWithoutLocale.startsWith('/') ? pathWithoutLocale : `/${pathWithoutLocale}`;
	return {
		en: `/en${clean === '/' ? '' : clean}`,
		de: `/de${clean === '/' ? '' : clean}`
	};
}

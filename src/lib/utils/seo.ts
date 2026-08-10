import type { Locale } from '$lib/schemas/common';
import { alternateLanguages } from '$lib/i18n';
import type { JsonLdObject } from '$lib/utils/jsonld';

const SITE_NAME = 'Demo Co.';

export function absoluteUrl(origin: string, path: string): string {
	return new URL(path, origin).toString();
}

export function buildPageMeta(opts: {
	origin: string;
	locale: Locale;
	pathWithoutLocale: string;
	title: string;
	description: string;
	ogImage?: string;
	type?: 'website' | 'article';
}) {
	const alts = alternateLanguages(opts.pathWithoutLocale);
	const canonicalPath = alts[opts.locale];
	const canonical = absoluteUrl(opts.origin, canonicalPath);
	return {
		title: `${opts.title} · ${SITE_NAME}`,
		description: opts.description,
		canonical,
		ogImage: opts.ogImage ?? absoluteUrl(opts.origin, '/og-default.png'),
		type: opts.type ?? 'website',
		hreflang: {
			en: absoluteUrl(opts.origin, alts.en),
			de: absoluteUrl(opts.origin, alts.de),
			xDefault: absoluteUrl(opts.origin, alts.en)
		},
		siteName: SITE_NAME
	};
}

export function organizationJsonLd(origin: string): JsonLdObject {
	return {
		'@context': 'https://schema.org',
		'@type': 'Organization',
		name: SITE_NAME,
		url: origin,
		description: 'A performance-first stack for teams that ship.'
	};
}

export function articleJsonLd(opts: {
	origin: string;
	locale: Locale;
	slug: string;
	title: string;
	excerpt: string;
	publishedAt: string;
	authorName: string;
}): JsonLdObject {
	const path = `/${opts.locale}/blog/${opts.slug}`;
	return {
		'@context': 'https://schema.org',
		'@type': 'Article',
		headline: opts.title,
		description: opts.excerpt,
		datePublished: opts.publishedAt,
		author: {
			'@type': 'Person',
			name: opts.authorName
		},
		mainEntityOfPage: absoluteUrl(opts.origin, path),
		image: absoluteUrl(opts.origin, `/api/og/${opts.slug}`)
	};
}

export function breadcrumbJsonLd(
	origin: string,
	items: { name: string; path: string }[]
): JsonLdObject {
	return {
		'@context': 'https://schema.org',
		'@type': 'BreadcrumbList',
		itemListElement: items.map((item, index) => ({
			'@type': 'ListItem',
			position: index + 1,
			name: item.name,
			item: absoluteUrl(origin, item.path)
		}))
	};
}

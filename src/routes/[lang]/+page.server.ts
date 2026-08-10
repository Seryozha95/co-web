import type { PageServerLoad } from './$types';
import { buildPageMeta, organizationJsonLd } from '$lib/utils/seo';
import { t } from '$lib/i18n';
import { publicRuntime } from '$lib/vercel/public-runtime';

// Edge SSR so the shared header gets a live session (Logout) on first paint.
export const prerender = false;
export const config = publicRuntime;

export const load: PageServerLoad = async ({ parent, url }) => {
	const { lang } = await parent();
	const meta = buildPageMeta({
		origin: url.origin,
		locale: lang,
		pathWithoutLocale: '/',
		title: t(lang, 'home.brand'),
		description: t(lang, 'home.hero.subtitle')
	});

	return {
		meta,
		jsonLd: organizationJsonLd(url.origin),
		runtimeHint: 'edge'
	};
};

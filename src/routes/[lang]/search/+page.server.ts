import type { PageServerLoad } from './$types';
import { posts, tags } from '$lib/server/data';
import { parseSearchParams, searchPosts } from '$lib/utils/search';
import { buildPageMeta } from '$lib/utils/seo';
import { t } from '$lib/i18n';
import { publicRuntime } from '$lib/vercel/public-runtime';

export const prerender = false;
export const config = publicRuntime;

export const load: PageServerLoad = async ({ url, parent }) => {
	const { lang } = await parent();
	const state = parseSearchParams(url);
	const results = searchPosts(posts, lang, state).map((p) => ({
		slug: p.slug,
		title: (p.translations[lang] ?? p.translations.en).title,
		excerpt: (p.translations[lang] ?? p.translations.en).excerpt,
		tags: p.tags,
		publishedAt: p.publishedAt
	}));

	return {
		state,
		results,
		tags: tags.map((tag) => ({
			slug: tag.slug,
			label: tag.label[lang] ?? tag.label.en
		})),
		meta: buildPageMeta({
			origin: url.origin,
			locale: lang,
			pathWithoutLocale: '/search',
			title: t(lang, 'search.title'),
			description: t(lang, 'search.placeholder')
		})
	};
};

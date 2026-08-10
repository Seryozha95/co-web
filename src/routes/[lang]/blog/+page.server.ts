import { building } from '$app/environment';
import type { PageServerLoad } from './$types';
import { posts } from '$lib/server/data';
import { buildPageMeta } from '$lib/utils/seo';
import { t } from '$lib/i18n';
import { publicRuntime } from '$lib/vercel/public-runtime';

export const prerender = true;
export const config = publicRuntime;

const PAGE_SIZE = 6;

export const load: PageServerLoad = async ({ url, parent }) => {
	const { lang } = await parent();
	// searchParams unavailable while prerendering — bake page 1 at build time.
	const pageParam = building ? '1' : (url.searchParams.get('page') ?? '1');
	const page = Math.max(1, Number(pageParam) || 1);
	const sorted = [...posts].sort(
		(a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
	);
	const pageCount = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
	const safePage = Math.min(page, pageCount);
	const slice = sorted.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

	return {
		posts: slice.map((p) => ({
			slug: p.slug,
			title: (p.translations[lang] ?? p.translations.en).title,
			excerpt: (p.translations[lang] ?? p.translations.en).excerpt,
			tags: p.tags,
			author: p.author,
			publishedAt: p.publishedAt,
			readingTimeMinutes: p.readingTimeMinutes,
			coverColor: p.coverColor
		})),
		page: safePage,
		pageCount,
		meta: buildPageMeta({
			origin: url.origin,
			locale: lang,
			pathWithoutLocale: '/blog',
			title: t(lang, 'blog.title'),
			description: t(lang, 'home.hero.subtitle')
		})
	};
};

import { error } from '@sveltejs/kit';
import type { EntryGenerator, PageServerLoad } from './$types';
import { getPostBySlug, posts } from '$lib/server/data';
import { locales } from '$lib/schemas/common';
import { renderMarkdown } from '$lib/utils/markdown';
import { articleJsonLd, breadcrumbJsonLd, buildPageMeta } from '$lib/utils/seo';
import { t } from '$lib/i18n';
import { publicRuntime } from '$lib/vercel/public-runtime';

export const prerender = true;
export const config = publicRuntime;

export const entries: EntryGenerator = () =>
	locales.flatMap((lang) => posts.map((p) => ({ lang, slug: p.slug })));

export const load: PageServerLoad = async ({ params, parent, url }) => {
	const { lang } = await parent();
	const post = getPostBySlug(params.slug);
	if (!post) error(404, { message: 'Post not found' });

	const tr = post.translations[lang] ?? post.translations.en;
	const html = renderMarkdown(tr.body);
	const ogImage = `${url.origin}/api/og/${post.slug}`;

	return {
		post: {
			slug: post.slug,
			title: tr.title,
			excerpt: tr.excerpt,
			html,
			tags: post.tags,
			author: post.author,
			publishedAt: post.publishedAt,
			readingTimeMinutes: post.readingTimeMinutes,
			coverColor: post.coverColor
		},
		meta: buildPageMeta({
			origin: url.origin,
			locale: lang,
			pathWithoutLocale: `/blog/${post.slug}`,
			title: tr.title,
			description: tr.excerpt,
			ogImage,
			type: 'article'
		}),
		jsonLd: [
			articleJsonLd({
				origin: url.origin,
				locale: lang,
				slug: post.slug,
				title: tr.title,
				excerpt: tr.excerpt,
				publishedAt: post.publishedAt,
				authorName: post.author.name
			}),
			breadcrumbJsonLd(url.origin, [
				{ name: t(lang, 'nav.home'), path: `/${lang}` },
				{ name: t(lang, 'blog.title'), path: `/${lang}/blog` },
				{ name: tr.title, path: `/${lang}/blog/${post.slug}` }
			])
		]
	};
};

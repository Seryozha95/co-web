import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { getPostBySlug } from '$lib/server/data';
import { renderMarkdown } from '$lib/utils/markdown';
import { articleJsonLd, breadcrumbJsonLd, buildPageMeta } from '$lib/utils/seo';
import { t } from '$lib/i18n';

export const prerender = false;
// Markdown sanitize uses isomorphic-dompurify/jsdom — not supported on Vercel Edge.
export const config = { runtime: 'nodejs22.x' };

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

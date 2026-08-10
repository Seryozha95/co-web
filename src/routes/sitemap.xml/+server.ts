import type { RequestHandler } from './$types';
import { posts } from '$lib/server/data';
import { locales } from '$lib/schemas/common';
import { publicRuntime } from '$lib/vercel/public-runtime';

export const prerender = true;
export const config = publicRuntime;

export const GET: RequestHandler = async ({ url }) => {
	const paths = ['', '/blog', '/search', '/login'];
	const urls: string[] = [];

	for (const lang of locales) {
		for (const path of paths) {
			urls.push(`${url.origin}/${lang}${path}`);
		}
		for (const post of posts) {
			urls.push(`${url.origin}/${lang}/blog/${post.slug}`);
		}
	}

	const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((loc) => `  <url><loc>${loc}</loc></url>`).join('\n')}
</urlset>`;

	return new Response(body, {
		headers: { 'content-type': 'application/xml; charset=utf-8' }
	});
};

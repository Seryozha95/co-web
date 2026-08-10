import type { RequestHandler } from './$types';

export const prerender = true;
export const config = { runtime: 'nodejs22.x' };

export const GET: RequestHandler = async ({ url }) => {
	const body = `User-agent: *\nAllow: /\nSitemap: ${url.origin}/sitemap.xml\n`;
	return new Response(body, {
		headers: { 'content-type': 'text/plain; charset=utf-8' }
	});
};

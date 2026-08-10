import type { RequestHandler } from './$types';
import { publicRuntime } from '$lib/vercel/public-runtime';

export const prerender = true;
export const config = publicRuntime;

export const GET: RequestHandler = async ({ url }) => {
	const body = `User-agent: *\nAllow: /\nSitemap: ${url.origin}/sitemap.xml\n`;
	return new Response(body, {
		headers: { 'content-type': 'text/plain; charset=utf-8' }
	});
};

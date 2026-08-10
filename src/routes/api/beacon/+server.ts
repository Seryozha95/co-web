import type { RequestHandler } from './$types';
import { ensureServerSentry } from '$lib/server/sentry-init';

export const prerender = false;
export const config = { runtime: 'nodejs22.x' };

ensureServerSentry();

export const POST: RequestHandler = async ({ request }) => {
	const text = await request.text();
	// Demo sink — in production forward to analytics/error pipeline.
	if (text.length > 0 && text.length < 10_000) {
		console.info('[beacon]', text.slice(0, 500));
	}
	return new Response(null, { status: 204 });
};

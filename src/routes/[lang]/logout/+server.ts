import { redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { clearSessionCookie } from '$lib/server/auth';
import { ensureServerSentry } from '$lib/server/sentry-init';

export const prerender = false;
export const config = { runtime: 'nodejs22.x' };

ensureServerSentry();

export const POST: RequestHandler = async ({ cookies, params }) => {
	clearSessionCookie(cookies);
	redirect(303, `/${params.lang}`);
};

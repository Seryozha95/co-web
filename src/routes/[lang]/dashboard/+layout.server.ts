import { redirect } from '@sveltejs/kit';
import type { LayoutServerLoad } from './$types';
import { ensureServerSentry } from '$lib/server/sentry-init';

export const prerender = false;
export const config = { runtime: 'nodejs22.x' };

ensureServerSentry();

export const load: LayoutServerLoad = async ({ locals, params }) => {
	if (!locals.user) {
		redirect(303, `/${params.lang}/login`);
	}
	return { user: locals.user };
};

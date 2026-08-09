import type { Handle } from '@sveltejs/kit';
import { readSessionCookie } from '$lib/server/auth';

export const handle: Handle = async ({ event, resolve }) => {
	event.locals.user = await readSessionCookie(event.cookies);

	const lang = event.params.lang === 'de' ? 'de' : 'en';

	return resolve(event, {
		transformPageChunk: ({ html }) => html.replace('%lang%', lang)
	});
};

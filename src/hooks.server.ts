import type { Handle, HandleServerError } from '@sveltejs/kit';
import { readSessionCookie } from '$lib/server/auth';
import { captureServerException } from '$lib/server/sentry-capture';

export const handle: Handle = async ({ event, resolve }) => {
	event.locals.user = await readSessionCookie(event.cookies);

	const lang = event.params.lang === 'de' ? 'de' : 'en';

	return resolve(event, {
		transformPageChunk: ({ html }) => html.replace('%lang%', lang)
	});
};

export const handleError: HandleServerError = ({ error }) => {
	console.error(error);
	// No `@sentry/sveltekit` import in this file — Edge cannot reference that package.
	captureServerException(error);
};

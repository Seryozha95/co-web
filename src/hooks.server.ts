import type { Handle, HandleServerError } from '@sveltejs/kit';
import { resolveLocale } from '$lib/i18n';
import { readSessionCookie } from '$lib/server/auth';
import { captureServerException } from '$lib/server/sentry-capture';

export const handle: Handle = async ({ event, resolve }) => {
	event.locals.user = await readSessionCookie(event.cookies);

	const lang = resolveLocale(event.params.lang);

	return resolve(event, {
		transformPageChunk: ({ html }) => html.replace('%lang%', lang)
	});
};

export const handleError: HandleServerError = ({ error }) => {
	console.error(error);
	const err = error instanceof Error ? error : new Error(String(error));
	captureServerException(err);
};

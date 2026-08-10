import { sequence } from '@sveltejs/kit/hooks';
import type { Handle, HandleServerError } from '@sveltejs/kit';
import { readSessionCookie } from '$lib/server/auth';
import { isVercelEdge } from '$lib/server/runtime';

const appHandle: Handle = async ({ event, resolve }) => {
	event.locals.user = await readSessionCookie(event.cookies);

	const lang = event.params.lang === 'de' ? 'de' : 'en';

	return resolve(event, {
		transformPageChunk: ({ html }) => html.replace('%lang%', lang)
	});
};

const nodeHandlePromise = (async (): Promise<Handle> => {
	if (isVercelEdge()) return appHandle;
	const Sentry = await import('@sentry/sveltekit');
	return sequence(Sentry.sentryHandle(), appHandle);
})();

export const handle: Handle = async (input) => {
	const nodeHandle = await nodeHandlePromise;
	return nodeHandle(input);
};

export const handleError: HandleServerError = async (input) => {
	if (isVercelEdge()) {
		console.error(input.error);
		return;
	}
	const Sentry = await import('@sentry/sveltekit');
	return Sentry.handleErrorWithSentry()(input);
};

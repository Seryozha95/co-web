import type { HandleClientError } from '@sveltejs/kit';
import { isSentryEnabled, sentryPublicConfig } from './lib/config/sentry';
import type { DemoSentry } from './lib/client/sentry-global';

const fallbackHandleError: HandleClientError = (input) => {
	console.error(input.error);
	return { message: 'Something went wrong' };
};

let sentryHandleError: HandleClientError | undefined;

export const handleError: HandleClientError = (input) => {
	if (sentryHandleError) return sentryHandleError(input);
	return fallbackHandleError(input);
};

function bootSentry() {
	if (!isSentryEnabled(sentryPublicConfig.dsn)) return;

	void import('@sentry/sveltekit').then((Sentry) => {
		Sentry.init({
			dsn: sentryPublicConfig.dsn,
			tracesSampleRate: sentryPublicConfig.tracesSampleRate
		});
		// Expose for `$lib/client/sentry-stub` without a static SDK import in the entry graph.
		window.__demoSentry = Sentry as unknown as DemoSentry;
		// Pass a HandleClientError so Sentry's generic resolves to client, not server|client.
		sentryHandleError = Sentry.handleErrorWithSentry(fallbackHandleError);
	});
}

function scheduleSentryBoot() {
	const run = () => bootSentry();
	if (typeof requestIdleCallback === 'function') {
		requestIdleCallback(run, { timeout: 3500 });
		return;
	}
	window.setTimeout(run, 2000);
}

if (document.readyState === 'complete') {
	scheduleSentryBoot();
} else {
	window.addEventListener('load', scheduleSentryBoot, { once: true });
}

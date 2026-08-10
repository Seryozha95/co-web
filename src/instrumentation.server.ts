import { isSentryEnabled, sentryPublicConfig } from '$lib/config/sentry';
import { isVercelEdge } from '$lib/server/runtime';

async function initSentry() {
	// Edge builds externalize `@sentry/sveltekit`; never load it there.
	if (isVercelEdge()) return;
	if (!isSentryEnabled(sentryPublicConfig.dsn)) return;

	const Sentry = await import('@sentry/sveltekit');
	Sentry.init({
		dsn: sentryPublicConfig.dsn,
		tracesSampleRate: sentryPublicConfig.tracesSampleRate
	});
}

void initSentry();

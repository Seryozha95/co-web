import * as Sentry from '@sentry/sveltekit';
import { isSentryEnabled, sentryPublicConfig } from '$lib/config/sentry';

if (isSentryEnabled(sentryPublicConfig.dsn)) {
	Sentry.init({
		dsn: sentryPublicConfig.dsn,
		tracesSampleRate: sentryPublicConfig.tracesSampleRate
	});
}

// Expose for `$lib/client/sentry-stub` without importing the SDK into Edge SSR graphs.
(window as unknown as { __demoSentry?: typeof Sentry }).__demoSentry = Sentry;

export const handleError = Sentry.handleErrorWithSentry();

import * as Sentry from '@sentry/sveltekit';
import { isSentryEnabled, sentryPublicConfig } from './lib/config/sentry';
import type { DemoSentry } from './lib/client/sentry-global';

if (isSentryEnabled(sentryPublicConfig.dsn)) {
	Sentry.init({
		dsn: sentryPublicConfig.dsn,
		tracesSampleRate: sentryPublicConfig.tracesSampleRate
	});
}

// Expose for `$lib/client/sentry-stub` without importing the SDK into Edge SSR graphs.
window.__demoSentry = Sentry as DemoSentry;

export const handleError = Sentry.handleErrorWithSentry();

import * as Sentry from '@sentry/sveltekit';
import { isSentryEnabled, sentryPublicConfig } from '$lib/config/sentry';

if (isSentryEnabled(sentryPublicConfig.dsn)) {
	Sentry.init({
		dsn: sentryPublicConfig.dsn,
		tracesSampleRate: sentryPublicConfig.tracesSampleRate
	});
}

export const handleError = Sentry.handleErrorWithSentry();

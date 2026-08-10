import * as Sentry from '@sentry/sveltekit';
import { isSentryEnabled, sentryPublicConfig } from '$lib/config/sentry';

type SentryGlobal = typeof globalThis & {
	__demoSentry?: typeof Sentry;
	__demoSentryReady?: boolean;
};

/**
 * Node-only Sentry bootstrap. Import from `nodejs22.x` route modules so Edge
 * bundles never see `@sentry/sveltekit` (Vercel rejects that package on Edge).
 */
export function ensureServerSentry() {
	const g = globalThis as SentryGlobal;
	if (g.__demoSentryReady) return;
	g.__demoSentryReady = true;

	if (!isSentryEnabled(sentryPublicConfig.dsn)) return;

	Sentry.init({
		dsn: sentryPublicConfig.dsn,
		tracesSampleRate: sentryPublicConfig.tracesSampleRate
	});
	g.__demoSentry = Sentry;
}

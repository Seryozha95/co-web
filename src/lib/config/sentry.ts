import { env } from '$env/dynamic/public';

const isDev = import.meta.env.DEV;

/** Client-safe Sentry options built from public env. */
export const sentryPublicConfig = {
	dsn: env.PUBLIC_SENTRY_DSN || undefined,
	// Keep tracing light — Replay is omitted on purpose (bundle budget).
	tracesSampleRate: isDev ? 1.0 : 0.1
} as const;

export function isSentryEnabled(dsn = sentryPublicConfig.dsn): dsn is string {
	return Boolean(dsn);
}

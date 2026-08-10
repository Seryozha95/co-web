import { env } from '$env/dynamic/public';

const isDev = import.meta.env.DEV;

/** Client-safe Sentry options built from public env. */
export const sentryPublicConfig = {
	dsn: env.PUBLIC_SENTRY_DSN || undefined,
	tracesSampleRate: isDev ? 1.0 : 0.2,
	replaysSessionSampleRate: 0,
	replaysOnErrorSampleRate: 1.0
} as const;

export function isSentryEnabled(dsn = sentryPublicConfig.dsn): dsn is string {
	return Boolean(dsn);
}

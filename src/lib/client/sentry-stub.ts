import { browser } from '$app/environment';
import { reportClientError } from '$lib/client/beacon';

type CaptureContext = { source?: string; status?: number };

type SentryBrowser = {
	withScope: (cb: (scope: { setTag: (k: string, v: string) => void }) => void) => void;
	captureException: (error: unknown) => void;
	captureMessage: (message: string) => void;
};

function getBrowserSentry(): SentryBrowser | undefined {
	if (!browser) return undefined;
	return (window as unknown as { __demoSentry?: SentryBrowser }).__demoSentry;
}

function toError(error: unknown): Error {
	if (error instanceof Error) return error;
	if (typeof error === 'string') return new Error(error);
	return new Error('Unknown client error');
}

/**
 * App-facing reporter: beacon always; Sentry only via the client hook global
 * (no `@sentry/sveltekit` import — that package must not enter Edge SSR graphs).
 */
export const Sentry = {
	captureException(error: unknown, context?: CaptureContext) {
		const err = toError(error);
		const sdk = getBrowserSentry();
		sdk?.withScope((scope) => {
			if (context?.source) scope.setTag('source', context.source);
			if (context?.status != null) scope.setTag('status', String(context.status));
			sdk.captureException(err);
		});

		reportClientError({
			message: err.message,
			source: context?.source ?? 'client',
			status: context?.status
		});
	},

	captureMessage(message: string, context?: CaptureContext) {
		const sdk = getBrowserSentry();
		sdk?.withScope((scope) => {
			if (context?.source) scope.setTag('source', context.source);
			if (context?.status != null) scope.setTag('status', String(context.status));
			sdk.captureMessage(message);
		});

		reportClientError({
			message,
			source: context?.source ?? 'client',
			status: context?.status
		});
	}
};

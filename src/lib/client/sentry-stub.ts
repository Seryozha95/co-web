import { browser } from '$app/environment';
import { reportClientError } from '$lib/client/beacon';
import type { DemoSentry } from '$lib/client/sentry-global';

type CaptureContext = { source?: string; status?: number };
type Reportable = Error | string;

function getBrowserSentry(): DemoSentry | undefined {
	if (!browser) return undefined;
	return window.__demoSentry;
}

function toError(error: Reportable): Error {
	return error instanceof Error ? error : new Error(error);
}

/**
 * App-facing reporter: beacon always; Sentry only via the client hook global
 * (no `@sentry/sveltekit` import — that package must not enter Edge SSR graphs).
 */
export const Sentry = {
	captureException(error: Reportable, context?: CaptureContext) {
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

import * as SentrySdk from '@sentry/sveltekit';
import { reportClientError } from '$lib/client/beacon';

type CaptureContext = { source?: string; status?: number };

function toError(error: unknown): Error {
	if (error instanceof Error) return error;
	if (typeof error === 'string') return new Error(error);
	return new Error('Unknown client error');
}

/**
 * App-facing reporter: dual-writes to Sentry (when initialized) and the take-home beacon.
 */
export const Sentry = {
	captureException(error: unknown, context?: CaptureContext) {
		const err = toError(error);
		SentrySdk.withScope((scope) => {
			if (context?.source) scope.setTag('source', context.source);
			if (context?.status != null) scope.setTag('status', String(context.status));
			SentrySdk.captureException(err);
		});

		reportClientError({
			message: err.message,
			source: context?.source ?? 'client',
			status: context?.status
		});
	},

	captureMessage(message: string, context?: CaptureContext) {
		SentrySdk.withScope((scope) => {
			if (context?.source) scope.setTag('source', context.source);
			if (context?.status != null) scope.setTag('status', String(context.status));
			SentrySdk.captureMessage(message);
		});

		reportClientError({
			message,
			source: context?.source ?? 'client',
			status: context?.status
		});
	}
};

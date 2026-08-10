import { reportClientError } from '$lib/client/beacon';

type CaptureContext = { source?: string; status?: number };

function toError(error: unknown): Error {
	if (error instanceof Error) return error;
	if (typeof error === 'string') return new Error(error);
	return new Error('Unknown client error');
}

async function reportToSentry(
	error: Error,
	context?: CaptureContext,
	kind: 'exception' | 'message' = 'exception'
) {
	try {
		const SentrySdk = await import('@sentry/sveltekit');
		SentrySdk.withScope((scope) => {
			if (context?.source) scope.setTag('source', context.source);
			if (context?.status != null) scope.setTag('status', String(context.status));
			if (kind === 'message') SentrySdk.captureMessage(error.message);
			else SentrySdk.captureException(error);
		});
	} catch {
		// Sentry may be unavailable on Edge-only server graphs; beacon still fires.
	}
}

/**
 * App-facing reporter: dual-writes to Sentry (when initialized) and the take-home beacon.
 */
export const Sentry = {
	captureException(error: unknown, context?: CaptureContext) {
		const err = toError(error);
		void reportToSentry(err, context, 'exception');
		reportClientError({
			message: err.message,
			source: context?.source ?? 'client',
			status: context?.status
		});
	},

	captureMessage(message: string, context?: CaptureContext) {
		void reportToSentry(new Error(message), context, 'message');
		reportClientError({
			message,
			source: context?.source ?? 'client',
			status: context?.status
		});
	}
};

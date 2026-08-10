type SentryLike = {
	captureException: (error: Error) => void;
};

type SentryGlobal = typeof globalThis & {
	__demoSentry?: SentryLike;
};

function toError(error: Error | string): Error {
	return error instanceof Error ? error : new Error(error);
}

/** Capture via Node bootstrap only — safe to import from Edge-shared hooks. */
export function captureServerException(error: Error | string) {
	(globalThis as SentryGlobal).__demoSentry?.captureException(toError(error));
}

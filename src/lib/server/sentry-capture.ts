type SentryLike = {
	captureException: (error: unknown) => void;
};

type SentryGlobal = typeof globalThis & {
	__demoSentry?: SentryLike;
};

/** Capture via Node bootstrap only — safe to import from Edge-shared hooks. */
export function captureServerException(error: unknown) {
	(globalThis as SentryGlobal).__demoSentry?.captureException(error);
}

/**
 * Public routes on Vercel Edge. Do not import `@sentry/sveltekit` from modules
 * reachable by these routes — Vercel Edge rejects that package at deploy time.
 */
export const publicRuntime = {
	runtime: 'edge' as const
};

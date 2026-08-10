/**
 * Public routes run on Vercel Edge. `@sentry/sveltekit` is not Edge-compatible
 * (esbuild cannot resolve `$app/stores` when bundling it), so it is externalized
 * and only initialized on Node runtimes via dynamic import.
 */
export const publicRuntime = {
	runtime: 'edge' as const,
	external: ['@sentry/sveltekit']
};

/** True when executing inside a Vercel Edge Function. */
export function isVercelEdge(): boolean {
	return typeof (globalThis as { EdgeRuntime?: unknown }).EdgeRuntime !== 'undefined';
}

<script lang="ts">
	import './layout.css';
	import favicon from '$lib/assets/favicon.svg';
	import RUM from '$lib/components/layout/RUM.svelte';
	import { Sentry } from '$lib/client/sentry-stub';

	let { children } = $props();

	function onBoundaryError(error: Error | string) {
		const err = error instanceof Error ? error : new Error(error);
		Sentry.captureException(err, { source: 'svelte:boundary' });
	}
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<RUM />
<svelte:boundary
	onerror={(error) => {
		onBoundaryError(error instanceof Error ? error : String(error));
	}}
>
	{@render children()}
	{#snippet failed(error)}
		<section class="mx-auto max-w-xl px-4 py-24 text-center">
			<h1 class="font-display text-3xl font-bold">Something went wrong</h1>
			<p class="mt-3 text-ink-muted">
				{error instanceof Error ? error.message : 'Unexpected client error'}
			</p>
		</section>
	{/snippet}
</svelte:boundary>

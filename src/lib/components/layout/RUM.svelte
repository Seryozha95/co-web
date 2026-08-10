<script lang="ts">
	import { onMount } from 'svelte';
	import { sendBeaconPayload } from '$lib/client/beacon';
	import { Sentry } from '$lib/client/sentry-stub';

	onMount(async () => {
		// Errors always report; vitals are sampled.
		window.addEventListener('error', (event) => {
			const err =
				event.error instanceof Error ? event.error : new Error(event.message || 'Window error');
			Sentry.captureException(err, { source: 'window.error' });
		});
		window.addEventListener('unhandledrejection', (event) => {
			const err = event.reason instanceof Error ? event.reason : new Error(String(event.reason));
			Sentry.captureException(err, { source: 'unhandledrejection' });
		});

		if (Math.random() > 0.2) return;

		const { onCLS, onINP, onLCP, onTTFB } = await import('web-vitals');
		const send = (metric: { name: string; value: number; id: string }) => {
			sendBeaconPayload({
				type: 'web-vital',
				name: metric.name,
				value: metric.value,
				id: metric.id,
				path: location.pathname
			});
		};

		onCLS(send);
		onINP(send);
		onLCP(send);
		onTTFB(send);
	});
</script>

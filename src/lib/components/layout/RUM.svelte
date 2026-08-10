<script lang="ts">
	import { onMount } from 'svelte';
	import { sendBeaconPayload } from '$lib/client/beacon';
	import { Sentry } from '$lib/client/sentry-stub';

	onMount(async () => {
		// Errors always report; vitals are sampled.
		window.addEventListener('error', (event) => {
			Sentry.captureException(event.error ?? event.message, { source: 'window.error' });
		});
		window.addEventListener('unhandledrejection', (event) => {
			Sentry.captureException(event.reason, { source: 'unhandledrejection' });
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

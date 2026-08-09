<script lang="ts">
	import { onMount } from 'svelte';

	onMount(async () => {
		if (Math.random() > 0.2) return;
		const { onCLS, onINP, onLCP } = await import('web-vitals');
		const send = (metric: { name: string; value: number; id: string }) => {
			const body = JSON.stringify({
				type: 'web-vital',
				name: metric.name,
				value: metric.value,
				id: metric.id,
				path: location.pathname
			});
			if (navigator.sendBeacon) {
				navigator.sendBeacon('/api/beacon', body);
			} else {
				fetch('/api/beacon', {
					method: 'POST',
					headers: { 'content-type': 'application/json' },
					body,
					keepalive: true
				});
			}
		};
		onCLS(send);
		onINP(send);
		onLCP(send);

		window.addEventListener('error', (event) => {
			const payload = JSON.stringify({
				type: 'error',
				message: event.message,
				path: location.pathname
			});
			navigator.sendBeacon?.('/api/beacon', payload);
		});
	});
</script>

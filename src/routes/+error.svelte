<script lang="ts">
	import { browser } from '$app/environment';
	import { page } from '$app/state';
	import Button from '$lib/components/ui/Button.svelte';
	import { Sentry } from '$lib/client/sentry-stub';

	const lang = $derived(page.params.lang === 'de' ? 'de' : 'en');
	const title = $derived(lang === 'de' ? 'Seite nicht gefunden' : 'Page not found');
	const body = $derived(
		lang === 'de'
			? 'Diese Route existiert nicht. Versuche die Startseite oder die Suche.'
			: 'That route does not exist. Try the home page or search.'
	);
	const home = $derived(lang === 'de' ? 'Zur Startseite' : 'Back home');

	$effect(() => {
		if (!browser) return;
		const message = page.error?.message ?? `HTTP ${page.status}`;
		// Avoid noisy beacons for expected 404 navigation.
		if (page.status === 404) return;
		Sentry.captureException(message, {
			source: '+error.svelte',
			status: page.status
		});
	});
</script>

<section class="mx-auto max-w-xl px-4 py-24 text-center">
	<p class="text-sm font-semibold tracking-wide text-accent uppercase">
		{page.status === 404 ? '404' : page.status}
	</p>
	<h1 class="mt-3 font-display text-4xl font-bold">{page.status === 404 ? title : 'Error'}</h1>
	<p class="mt-4 text-ink-muted">{page.error?.message || body}</p>
	<div class="mt-8 flex justify-center">
		<Button href={`/${lang}`}>{home}</Button>
	</div>
</section>

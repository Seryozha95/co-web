<script lang="ts">
	import { browser } from '$app/environment';
	import { page } from '$app/state';
	import Button from '$lib/components/ui/Button.svelte';
	import { Sentry } from '$lib/client/sentry-stub';
	import { resolveLocale, t } from '$lib/i18n';

	const lang = $derived(resolveLocale(page.params.lang));
	const isNotFound = $derived(page.status === 404);
	const title = $derived(isNotFound ? t(lang, 'error.notFound') : t(lang, 'common.error'));
	const body = $derived(
		page.error?.message || (isNotFound ? t(lang, 'error.notFoundBody') : t(lang, 'common.error'))
	);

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
	<h1 class="mt-3 font-display text-4xl font-bold">{title}</h1>
	<p class="mt-4 text-ink-muted">{body}</p>
	<div class="mt-8 flex justify-center">
		<Button href={`/${lang}`}>{t(lang, 'error.backHome')}</Button>
	</div>
</section>

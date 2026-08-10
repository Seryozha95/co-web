<script lang="ts">
	import Seo from '$lib/components/layout/Seo.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import { Sentry } from '$lib/client/sentry-stub';
	import { t } from '$lib/i18n';

	let { data } = $props();
	const lang = $derived(data.lang);
	let sent = $state(false);

	function simulateSentryError() {
		Sentry.captureException(new Error('Sentry dashboard test error'), {
			source: 'dashboard-sentry-test'
		});
		sent = true;
	}
</script>

<Seo {...data.meta} />

<section class="mx-auto max-w-6xl px-4 py-12">
	<h1 class="font-display text-4xl font-bold">{t(lang, 'dashboard.title')}</h1>
	<p class="mt-2 text-ink-muted">
		{t(lang, 'dashboard.welcome', { name: data.user?.name ?? '' })}
	</p>
	<p class="mt-6 max-w-2xl text-ink-muted">{t(lang, 'dashboard.overview.body')}</p>
	<div class="mt-8 flex flex-wrap items-center gap-3">
		<Button href={`/${lang}/dashboard/items`}>{t(lang, 'dashboard.overview.cta')}</Button>
		<Button variant="danger" onclick={simulateSentryError}>
			{t(lang, 'dashboard.overview.sentryTest')}
		</Button>
		{#if sent}
			<p class="text-sm text-ink-muted" role="status">
				{t(lang, 'dashboard.overview.sentryTestSent')}
			</p>
		{/if}
	</div>
</section>

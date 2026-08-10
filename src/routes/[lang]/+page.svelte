<script lang="ts">
	import Seo from '$lib/components/layout/Seo.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import { t } from '$lib/i18n';

	let { data } = $props();
	const lang = $derived(data.lang);
</script>

<Seo {...data.meta} jsonLd={data.jsonLd} />

<section class="hero-atmosphere border-b border-border">
	<div
		class="mx-auto grid max-w-6xl gap-10 px-4 py-20 md:grid-cols-[1.2fr_0.8fr] md:items-end md:py-28"
	>
		<div>
			<p class="mb-4 font-display text-5xl font-bold tracking-tight text-ink md:text-7xl">
				{t(lang, 'home.brand')}
			</p>
			<h1 class="max-w-xl text-2xl leading-snug font-semibold text-ink md:text-3xl">
				{t(lang, 'home.hero.title')}
			</h1>
			<p class="mt-4 max-w-lg text-lg text-ink-muted">{t(lang, 'home.hero.subtitle')}</p>
			<div class="mt-8 flex flex-wrap gap-3">
				<Button href={`/${lang}/login`}>{t(lang, 'home.hero.cta')}</Button>
				<Button href={`/${lang}/blog`} variant="secondary">{t(lang, 'home.hero.secondary')}</Button>
			</div>
		</div>
		<div
			class="min-h-56 rounded-none border border-border bg-gradient-to-br from-accent-soft via-surface-elevated to-surface-muted p-6"
			aria-hidden="true"
		>
			<div class="h-full border border-dashed border-border/80 p-4">
				<p class="font-display text-3xl text-ink">LCP &lt; 2s</p>
				<p class="mt-3 text-sm text-ink-muted">
					Budgets in CI. Streaming where it helps. Prerendered public HTML.
				</p>
			</div>
		</div>
	</div>
</section>

<section class="mx-auto max-w-6xl px-4 py-16" aria-labelledby="features-title">
	<h2 id="features-title" class="font-display text-3xl font-bold text-ink">
		{t(lang, 'home.features.title')}
	</h2>
	<ul class="mt-8 grid gap-8 md:grid-cols-3">
		{#each ['f1', 'f2', 'f3'] as key (key)}
			<li>
				<h3 class="text-lg font-semibold text-ink">{t(lang, `home.features.${key}.title`)}</h3>
				<p class="mt-2 text-ink-muted">{t(lang, `home.features.${key}.body`)}</p>
			</li>
		{/each}
	</ul>
</section>

<section
	id="pricing"
	class="border-y border-border bg-surface-muted/40 py-16"
	aria-labelledby="pricing-title"
>
	<div class="mx-auto max-w-6xl px-4">
		<h2 id="pricing-title" class="font-display text-3xl font-bold text-ink">
			{t(lang, 'home.pricing.title')}
		</h2>
		<p class="mt-2 max-w-2xl text-ink-muted">{t(lang, 'home.pricing.subtitle')}</p>
		<div class="mt-10 grid gap-6 md:grid-cols-3">
			{#each ['starter', 'pro', 'scale'] as tier (tier)}
				<article class="border border-border bg-surface-elevated p-6">
					<h3 class="text-lg font-semibold">{t(lang, `home.pricing.${tier}.name`)}</h3>
					<p class="mt-3 font-display text-4xl font-bold">
						{t(lang, `home.pricing.${tier}.price`)}
					</p>
					<p class="mt-3 text-sm text-ink-muted">{t(lang, `home.pricing.${tier}.desc`)}</p>
					<div class="mt-6">
						<Button href={`/${lang}/login`} variant="secondary"
							>{t(lang, 'home.pricing.cta')}</Button
						>
					</div>
				</article>
			{/each}
		</div>
	</div>
</section>

<section class="mx-auto max-w-6xl px-4 py-16" aria-labelledby="social-title">
	<h2 id="social-title" class="font-display text-3xl font-bold text-ink">
		{t(lang, 'home.social.title')}
	</h2>
	<div class="mt-8 grid gap-8 md:grid-cols-2">
		<blockquote class="border-l-2 border-accent pl-4">
			<p class="text-lg text-ink">“{t(lang, 'home.social.q1')}”</p>
			<footer class="mt-3 text-sm text-ink-muted">{t(lang, 'home.social.a1')}</footer>
		</blockquote>
		<blockquote class="border-l-2 border-accent pl-4">
			<p class="text-lg text-ink">“{t(lang, 'home.social.q2')}”</p>
			<footer class="mt-3 text-sm text-ink-muted">{t(lang, 'home.social.a2')}</footer>
		</blockquote>
	</div>
</section>

<script lang="ts">
	import Seo from '$lib/components/layout/Seo.svelte';
	import Badge from '$lib/components/ui/Badge.svelte';
	import { formatDate, t } from '$lib/i18n';

	let { data } = $props();
	const lang = $derived(data.lang);
	const post = $derived(data.post);
</script>

<Seo {...data.meta} jsonLd={data.jsonLd} />

<article>
	<header
		class="border-b border-border"
		style={`background: linear-gradient(180deg, ${post.coverColor}33, transparent)`}
	>
		<div class="mx-auto max-w-3xl px-4 py-14">
			<nav class="mb-4 text-sm text-ink-muted" aria-label="Breadcrumb">
				<a href={`/${lang}`}>{t(lang, 'nav.home')}</a>
				<span aria-hidden="true"> / </span>
				<a href={`/${lang}/blog`}>{t(lang, 'blog.title')}</a>
			</nav>
			<div class="flex flex-wrap gap-2">
				{#each post.tags as tag (tag)}
					<Badge tone="accent">{tag}</Badge>
				{/each}
			</div>
			<h1 class="mt-4 font-display text-4xl leading-tight font-bold text-ink md:text-5xl">
				{post.title}
			</h1>
			<p class="mt-4 text-ink-muted">
				{post.author.name} · {formatDate(lang, post.publishedAt)} ·
				{t(lang, 'blog.readingTime', { minutes: post.readingTimeMinutes })}
			</p>
		</div>
	</header>
	<div
		class="mx-auto prose max-w-3xl px-4 py-10 prose-neutral dark:prose-invert prose-a:text-accent"
	>
		{@html post.html}
	</div>
</article>

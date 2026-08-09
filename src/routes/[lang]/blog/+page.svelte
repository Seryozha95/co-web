<script lang="ts">
	import Seo from '$lib/components/layout/Seo.svelte';
	import Badge from '$lib/components/ui/Badge.svelte';
	import { formatDate, t } from '$lib/i18n';

	let { data } = $props();
	const lang = $derived(data.lang);
</script>

<Seo {...data.meta} />

<section class="mx-auto max-w-6xl px-4 py-12">
	<h1 class="font-display text-4xl font-bold text-ink">{t(lang, 'blog.title')}</h1>

	{#if data.posts.length === 0}
		<p class="mt-8 text-ink-muted">{t(lang, 'blog.empty')}</p>
	{:else}
		<ul class="mt-10 grid gap-6 md:grid-cols-2">
			{#each data.posts as post (post.slug)}
				<li class="border border-border bg-surface-elevated">
					<a href={`/${lang}/blog/${post.slug}`} class="block no-underline">
						<div class="h-2" style={`background:${post.coverColor}`}></div>
						<div class="p-5">
							<div class="flex flex-wrap gap-2">
								{#each post.tags.slice(0, 3) as tag (tag)}
									<Badge>{tag}</Badge>
								{/each}
							</div>
							<h2 class="mt-3 text-xl font-semibold text-ink">{post.title}</h2>
							<p class="mt-2 text-sm text-ink-muted">{post.excerpt}</p>
							<p class="mt-4 text-xs text-ink-muted">
								{formatDate(lang, post.publishedAt)} ·
								{t(lang, 'blog.readingTime', { minutes: post.readingTimeMinutes })}
							</p>
						</div>
					</a>
				</li>
			{/each}
		</ul>

		<nav class="mt-10 flex items-center justify-between text-sm" aria-label="Pagination">
			{#if data.page > 1}
				<a href={`/${lang}/blog?page=${data.page - 1}`}>{t(lang, 'blog.prev')}</a>
			{:else}
				<span class="text-ink-muted">{t(lang, 'blog.prev')}</span>
			{/if}
			<span>{t(lang, 'blog.page', { page: data.page, pages: data.pageCount })}</span>
			{#if data.page < data.pageCount}
				<a href={`/${lang}/blog?page=${data.page + 1}`}>{t(lang, 'blog.next')}</a>
			{:else}
				<span class="text-ink-muted">{t(lang, 'blog.next')}</span>
			{/if}
		</nav>
	{/if}
</section>

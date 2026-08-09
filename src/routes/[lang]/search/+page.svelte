<script lang="ts">
	import { goto } from '$app/navigation';
	import Seo from '$lib/components/layout/Seo.svelte';
	import { formatDate, t } from '$lib/i18n';
	import { serializeSearchParams, type SearchSort } from '$lib/utils/search';

	let { data } = $props();
	const lang = $derived(data.lang);

	let q = $state('');
	let tag = $state('');
	let sort = $state<SearchSort>('newest');

	$effect(() => {
		q = data.state.q;
		tag = data.state.tag;
		sort = data.state.sort;
	});

	function apply(next?: Partial<{ q: string; tag: string; sort: SearchSort }>) {
		const state = {
			q: next?.q ?? q,
			tag: next?.tag ?? tag,
			sort: next?.sort ?? sort
		};
		goto(`/${lang}/search${serializeSearchParams(state)}`, {
			keepFocus: true,
			noScroll: true
		});
	}
</script>

<Seo {...data.meta} />

<section class="mx-auto max-w-3xl px-4 py-12">
	<h1 class="font-display text-4xl font-bold">{t(lang, 'search.title')}</h1>

	<form
		class="mt-8 grid gap-4"
		method="GET"
		action={`/${lang}/search`}
		onsubmit={(e) => {
			e.preventDefault();
			apply();
		}}
	>
		<label class="block text-sm font-medium" for="q">{t(lang, 'search.placeholder')}</label>
		<input
			id="q"
			name="q"
			bind:value={q}
			class="rounded-md border border-border bg-surface-elevated px-3 py-2"
			placeholder={t(lang, 'search.placeholder')}
		/>

		<div class="grid gap-4 sm:grid-cols-2">
			<label class="text-sm font-medium" for="tag">
				{t(lang, 'search.tag.label')}
				<select
					id="tag"
					name="tag"
					class="mt-1 w-full rounded-md border border-border bg-surface-elevated px-3 py-2"
					bind:value={tag}
					onchange={() => apply({ tag })}
				>
					<option value="">{t(lang, 'search.allTags')}</option>
					{#each data.tags as item (item.slug)}
						<option value={item.slug}>{item.label}</option>
					{/each}
				</select>
			</label>
			<label class="text-sm font-medium" for="sort">
				{t(lang, 'search.sort.label')}
				<select
					id="sort"
					name="sort"
					class="mt-1 w-full rounded-md border border-border bg-surface-elevated px-3 py-2"
					bind:value={sort}
					onchange={() => apply({ sort })}
				>
					<option value="newest">{t(lang, 'search.sort.newest')}</option>
					<option value="oldest">{t(lang, 'search.sort.oldest')}</option>
					<option value="title">{t(lang, 'search.sort.title')}</option>
				</select>
			</label>
		</div>
		<button
			type="submit"
			class="justify-self-start rounded-md bg-accent px-4 py-2 text-sm font-semibold text-accent-fg"
		>
			{t(lang, 'nav.search')}
		</button>
	</form>

	{#if data.state.q || data.state.tag}
		<p class="mt-8 text-sm text-ink-muted">
			{t(lang, 'search.results', {
				count: data.results.length,
				query: data.state.q || data.state.tag
			})}
		</p>
	{/if}

	{#if data.results.length === 0}
		<p class="mt-6 text-ink-muted">{t(lang, 'search.noResults')}</p>
	{:else}
		<ul class="mt-6 divide-y divide-border border-y border-border">
			{#each data.results as result (result.slug)}
				<li class="py-4">
					<a
						class="text-lg font-semibold no-underline hover:underline"
						href={`/${lang}/blog/${result.slug}`}
					>
						{result.title}
					</a>
					<p class="mt-1 text-sm text-ink-muted">{result.excerpt}</p>
					<p class="mt-2 text-xs text-ink-muted">{formatDate(lang, result.publishedAt)}</p>
				</li>
			{/each}
		</ul>
	{/if}
</section>

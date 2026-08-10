<script lang="ts">
	import { goto, invalidateAll } from '$app/navigation';
	import { page } from '$app/state';
	import type { Locale } from '$lib/schemas/common';
	import { itemStatuses, type ItemStatus } from '$lib/schemas/common';
	import type { Item } from '$lib/schemas/item';
	import type { ItemsQueryResult, SortDir, SortField } from '$lib/server/items/query';
	import Combobox from '$lib/components/ui/Combobox.svelte';
	import Badge from '$lib/components/ui/Badge.svelte';
	import Skeleton from '$lib/components/ui/Skeleton.svelte';
	import Alert from '$lib/components/ui/Alert.svelte';
	import { formatCurrency, formatDate, formatPercent, t } from '$lib/i18n';

	type Props = {
		lang: Locale;
		canEdit: boolean;
		facets: ItemsQueryResult['facets'];
		total: number;
		pageNum: number;
		pageCount: number;
		itemsPromise: Promise<ItemsQueryResult>;
	};

	let { lang, canEdit, facets, total, pageNum, pageCount, itemsPromise }: Props = $props();

	let message = $state<{ tone: 'success' | 'danger' | 'info'; text: string } | null>(null);
	let optimistic = $state<Record<string, ItemStatus>>({});

	const statusOptions = $derived(
		itemStatuses.map((value) => ({ value, label: t(lang, `status.${value}`) }))
	);

	const activeSort = $derived.by(() => {
		const raw = page.url.searchParams.get('sort') ?? 'updatedAt:desc';
		const [field, dir] = raw.split(':');
		return {
			field: (field || 'updatedAt') as SortField,
			dir: (dir === 'asc' ? 'asc' : 'desc') as SortDir
		};
	});

	const columns: { field: SortField; labelKey: string }[] = [
		{ field: 'name', labelKey: 'dashboard.items.column.name' },
		{ field: 'status', labelKey: 'dashboard.items.column.status' },
		{ field: 'channel', labelKey: 'dashboard.items.column.channel' },
		{ field: 'owner', labelKey: 'dashboard.items.column.owner' },
		{ field: 'budget', labelKey: 'dashboard.items.column.budget' },
		{ field: 'spent', labelKey: 'dashboard.items.column.spent' },
		{ field: 'ctr', labelKey: 'dashboard.items.column.ctr' },
		{ field: 'updatedAt', labelKey: 'dashboard.items.column.updated' }
	];

	function updateParam(key: string, value: string | null) {
		const url = new URL(page.url);
		if (!value) url.searchParams.delete(key);
		else url.searchParams.set(key, value);
		if (key !== 'page') url.searchParams.set('page', '1');
		goto(`${url.pathname}?${url.searchParams.toString()}`, {
			keepFocus: true,
			noScroll: true
		});
	}

	function defaultDir(field: SortField): SortDir {
		return field === 'name' || field === 'status' || field === 'channel' || field === 'owner'
			? 'asc'
			: 'desc';
	}

	function toggleSort(field: SortField) {
		const dir =
			activeSort.field === field ? (activeSort.dir === 'asc' ? 'desc' : 'asc') : defaultDir(field);
		updateParam('sort', `${field}:${dir}`);
	}

	function ariaSort(field: SortField): 'ascending' | 'descending' | 'none' {
		if (activeSort.field !== field) return 'none';
		return activeSort.dir === 'asc' ? 'ascending' : 'descending';
	}

	function toggleFacet(key: 'status' | 'channel' | 'owner', value: string) {
		const url = new URL(page.url);
		const current = new Set(
			(url.searchParams.get(key) ?? '')
				.split(',')
				.map((s) => s.trim())
				.filter(Boolean)
		);
		if (current.has(value)) current.delete(value);
		else current.add(value);
		if (current.size === 0) url.searchParams.delete(key);
		else url.searchParams.set(key, [...current].join(','));
		url.searchParams.set('page', '1');
		goto(`${url.pathname}?${url.searchParams.toString()}`, { keepFocus: true, noScroll: true });
	}

	function isSelected(key: string, value: string) {
		return (page.url.searchParams.get(key) ?? '')
			.split(',')
			.map((s) => s.trim())
			.includes(value);
	}

	async function saveStatus(item: Item, next: string) {
		const previous = optimistic[item.id] ?? item.status;
		optimistic[item.id] = next as ItemStatus;
		message = null;

		const body = new FormData();
		body.set('id', item.id);
		body.set('status', next);

		const res = await fetch('?/updateStatus', {
			method: 'POST',
			body,
			headers: { accept: 'application/json' }
		});

		const payload = await res.json().catch(() => null);
		const failed = !res.ok || payload?.type === 'failure';

		if (failed) {
			optimistic[item.id] = previous;
			const code = payload?.data?.code;
			if (code === 'forbidden') {
				message = { tone: 'danger', text: t(lang, 'dashboard.items.forbidden') };
			} else if (code === 'unauthorized') {
				message = { tone: 'danger', text: t(lang, 'dashboard.items.unauthorized') };
			} else {
				message = { tone: 'danger', text: t(lang, 'dashboard.items.rolledBack') };
			}
			return;
		}

		message = { tone: 'success', text: t(lang, 'dashboard.items.saved') };
		await invalidateAll();
	}

	function statusTone(status: ItemStatus) {
		if (status === 'active') return 'success' as const;
		if (status === 'paused' || status === 'archived') return 'danger' as const;
		return 'accent' as const;
	}
</script>

<div class="grid gap-8 lg:grid-cols-[240px_1fr]">
	<aside class="space-y-6" aria-label={t(lang, 'dashboard.items.filters')}>
		<div>
			<h2 class="text-sm font-semibold tracking-wide text-ink-muted uppercase">
				{t(lang, 'dashboard.items.column.status')}
			</h2>
			<ul class="mt-2 space-y-1">
				{#each facets.status as facet (facet.value)}
					<li>
						<label class="flex cursor-pointer items-center gap-2 text-sm">
							<input
								type="checkbox"
								checked={isSelected('status', facet.value)}
								onchange={() => toggleFacet('status', facet.value)}
							/>
							<span>{t(lang, `status.${facet.value}`)} ({facet.count})</span>
						</label>
					</li>
				{/each}
			</ul>
		</div>
		<div>
			<h2 class="text-sm font-semibold tracking-wide text-ink-muted uppercase">
				{t(lang, 'dashboard.items.column.channel')}
			</h2>
			<ul class="mt-2 space-y-1">
				{#each facets.channel as facet (facet.value)}
					<li>
						<label class="flex cursor-pointer items-center gap-2 text-sm">
							<input
								type="checkbox"
								checked={isSelected('channel', facet.value)}
								onchange={() => toggleFacet('channel', facet.value)}
							/>
							<span>{t(lang, `channel.${facet.value}`)} ({facet.count})</span>
						</label>
					</li>
				{/each}
			</ul>
		</div>
		<div>
			<h2 class="text-sm font-semibold tracking-wide text-ink-muted uppercase">
				{t(lang, 'dashboard.items.column.owner')}
			</h2>
			<ul class="mt-2 max-h-48 space-y-1 overflow-auto">
				{#each facets.owner as facet (facet.value)}
					<li>
						<label class="flex cursor-pointer items-center gap-2 text-sm">
							<input
								type="checkbox"
								checked={isSelected('owner', facet.value)}
								onchange={() => toggleFacet('owner', facet.value)}
							/>
							<span>{facet.label} ({facet.count})</span>
						</label>
					</li>
				{/each}
			</ul>
		</div>
	</aside>

	<div>
		<div class="mb-4">
			<p class="text-sm text-ink-muted">{t(lang, 'dashboard.items.total', { total })}</p>
		</div>

		{#if message}
			<div class="mb-4">
				<Alert tone={message.tone}>{message.text}</Alert>
			</div>
		{/if}

		<div class="overflow-x-auto border border-border bg-surface-elevated">
			<table class="min-w-full text-left text-sm">
				<thead class="bg-surface-muted text-xs tracking-wide text-ink-muted uppercase">
					<tr>
						{#each columns as col (col.field)}
							<th class="px-3 py-3" scope="col" aria-sort={ariaSort(col.field)}>
								<button
									type="button"
									class="font-inherit inline-flex items-center gap-1 tracking-wide text-ink-muted uppercase hover:text-ink"
									onclick={() => toggleSort(col.field)}
								>
									{t(lang, col.labelKey)}
									{#if activeSort.field === col.field}
										<span aria-hidden="true">{activeSort.dir === 'asc' ? '↑' : '↓'}</span>
									{/if}
								</button>
							</th>
						{/each}
					</tr>
				</thead>
				<tbody>
					{#await itemsPromise}
						{#each Array.from({ length: 8 }, (_, i) => i) as row (row)}
							<tr class="border-t border-border">
								{#each Array.from({ length: 8 }, (_, i) => i) as col (col)}
									<td class="px-3 py-3"><Skeleton class="h-4 w-full" /></td>
								{/each}
							</tr>
						{/each}
					{:then result}
						{#if result.rows.length === 0}
							<tr>
								<td class="px-3 py-8 text-ink-muted" colspan="8">
									{t(lang, 'dashboard.items.empty')}
								</td>
							</tr>
						{:else}
							{#each result.rows as item (item.id)}
								{@const status = optimistic[item.id] ?? item.status}
								<tr class="border-t border-border" data-testid={`item-row-${item.id}`}>
									<td class="px-3 py-3 font-medium">{item.name}</td>
									<td class="px-3 py-3">
										{#if canEdit}
											<div class="min-w-40">
												<Combobox
													id={`status-${item.id}`}
													label={t(lang, 'dashboard.items.editStatus')}
													options={statusOptions}
													value={status}
													onChange={(next) => saveStatus(item, next)}
												/>
											</div>
										{:else}
											<Badge tone={statusTone(status)}>{t(lang, `status.${status}`)}</Badge>
										{/if}
									</td>
									<td class="px-3 py-3">{t(lang, `channel.${item.channel}`)}</td>
									<td class="px-3 py-3">{item.owner.name}</td>
									<td class="px-3 py-3">{formatCurrency(lang, item.budget)}</td>
									<td class="px-3 py-3">{formatCurrency(lang, item.spent)}</td>
									<td class="px-3 py-3">{formatPercent(lang, item.ctr)}</td>
									<td class="px-3 py-3">{formatDate(lang, item.updatedAt)}</td>
								</tr>
							{/each}
						{/if}
					{:catch}
						<tr>
							<td class="px-3 py-8" colspan="8">
								<Alert tone="danger">{t(lang, 'dashboard.items.partialError')}</Alert>
							</td>
						</tr>
					{/await}
				</tbody>
			</table>
		</div>

		<nav class="mt-4 flex items-center justify-between text-sm" aria-label="Pagination">
			{#if pageNum > 1}
				<a
					href={`?${new URLSearchParams({ ...Object.fromEntries(page.url.searchParams), page: String(pageNum - 1) })}`}
				>
					{t(lang, 'blog.prev')}
				</a>
			{:else}
				<span class="text-ink-muted">{t(lang, 'blog.prev')}</span>
			{/if}
			<span>{t(lang, 'dashboard.items.page', { page: pageNum, pages: pageCount })}</span>
			{#if pageNum < pageCount}
				<a
					href={`?${new URLSearchParams({ ...Object.fromEntries(page.url.searchParams), page: String(pageNum + 1) })}`}
				>
					{t(lang, 'blog.next')}
				</a>
			{:else}
				<span class="text-ink-muted">{t(lang, 'blog.next')}</span>
			{/if}
		</nav>
	</div>
</div>

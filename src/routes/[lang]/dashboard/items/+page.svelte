<script lang="ts">
	import Seo from '$lib/components/layout/Seo.svelte';
	import ItemsTable from '$lib/components/dashboard/ItemsTable.svelte';
	import { t } from '$lib/i18n';

	let { data } = $props();
	const lang = $derived(data.lang);
</script>

<Seo {...data.meta} />

<section class="mx-auto max-w-6xl px-4 py-10">
	<h1 class="text-4xl font-bold tracking-tight">{t(lang, 'dashboard.items.title')}</h1>
	<div class="mt-8">
		<ItemsTable
			{lang}
			canEdit={data.canEdit}
			facets={data.facets}
			total={data.total}
			pageNum={data.page}
			pageCount={data.pageCount}
			itemsPromise={data.items}
		/>
	</div>
</section>

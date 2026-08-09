<script lang="ts">
	import SiteHeader from '$lib/components/layout/SiteHeader.svelte';
	import SiteFooter from '$lib/components/layout/SiteFooter.svelte';

	let { data, children } = $props();
</script>

<div class="min-h-screen">
	<SiteHeader lang={data.lang} user={data.user} pathWithoutLocale={data.pathWithoutLocale} />
	<main id="main">
		{@render children()}
	</main>
	<SiteFooter lang={data.lang} />
</div>

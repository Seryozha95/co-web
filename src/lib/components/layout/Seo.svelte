<script lang="ts">
	import type { JsonLd } from '$lib/utils/jsonld';

	type Props = {
		title: string;
		description: string;
		canonical: string;
		ogImage: string;
		type?: string;
		hreflang: { en: string; de: string; xDefault: string };
		siteName: string;
		jsonLd?: JsonLd;
	};

	let {
		title,
		description,
		canonical,
		ogImage,
		type = 'website',
		hreflang,
		siteName,
		jsonLd
	}: Props = $props();

	const jsonLdHtml = $derived(
		jsonLd ? `<script type="application/ld+json">${JSON.stringify(jsonLd)}</${'script'}>` : ''
	);
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<link rel="canonical" href={canonical} />
	<link rel="alternate" hreflang="en" href={hreflang.en} />
	<link rel="alternate" hreflang="de" href={hreflang.de} />
	<link rel="alternate" hreflang="x-default" href={hreflang.xDefault} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:url" content={canonical} />
	<meta property="og:image" content={ogImage} />
	<meta property="og:type" content={type} />
	<meta property="og:site_name" content={siteName} />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={title} />
	<meta name="twitter:description" content={description} />
	<meta name="twitter:image" content={ogImage} />
	{#if jsonLdHtml}
		{@html jsonLdHtml}
	{/if}
</svelte:head>

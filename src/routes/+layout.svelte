<script lang="ts">
	import './layout.css';
	import favicon from '$lib/assets/favicon.svg';
	import RUM from '$lib/components/layout/RUM.svelte';

	let { children } = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<RUM />
{@render children()}

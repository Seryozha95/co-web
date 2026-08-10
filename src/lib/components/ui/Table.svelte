<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import type { Snippet } from 'svelte';

	type Props = HTMLAttributes<HTMLDivElement> & {
		children: Snippet;
		class?: string;
		caption?: string;
	};

	let { children, class: className = '', caption, ...rest }: Props = $props();
</script>

<div
	class={['overflow-x-auto border border-border bg-surface-elevated', className]
		.filter(Boolean)
		.join(' ')}
	{...rest}
>
	<table class="min-w-full text-left text-sm">
		{#if caption}
			<caption class="sr-only">{caption}</caption>
		{/if}
		{@render children()}
	</table>
</div>

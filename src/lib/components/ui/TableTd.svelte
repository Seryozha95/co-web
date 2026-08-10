<script lang="ts">
	import type { HTMLTdAttributes } from 'svelte/elements';
	import type { Snippet } from 'svelte';

	type Props = Omit<HTMLTdAttributes, 'class' | 'children'> & {
		children?: Snippet;
		class?: string;
	};

	let { children, class: className = '', ...rest }: Props = $props();
</script>

<td class={['px-3 py-3', className].filter(Boolean).join(' ')} {...rest}>
	{#if children}
		{@render children()}
	{/if}
</td>

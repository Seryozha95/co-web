<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import type { Snippet } from 'svelte';

	type Props = HTMLAttributes<HTMLTableRowElement> & {
		children: Snippet;
		class?: string;
	};

	let { children, class: className = '', ...rest }: Props = $props();
</script>

<tr class={['border-t border-border', className].filter(Boolean).join(' ')} {...rest}>
	{@render children()}
</tr>

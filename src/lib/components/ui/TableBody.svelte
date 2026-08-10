<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import type { Snippet } from 'svelte';

	type Props = HTMLAttributes<HTMLTableSectionElement> & {
		children: Snippet;
		class?: string;
	};

	let { children, class: className = '', ...rest }: Props = $props();
</script>

<tbody class={className} {...rest}>
	{@render children()}
</tbody>

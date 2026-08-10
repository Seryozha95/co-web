<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import type { Snippet } from 'svelte';

	type Props = HTMLAttributes<HTMLTableSectionElement> & {
		children: Snippet;
		class?: string;
	};

	let { children, class: className = '', ...rest }: Props = $props();
</script>

<thead
	class={['bg-surface-muted text-xs tracking-wide text-ink-muted uppercase', className]
		.filter(Boolean)
		.join(' ')}
	{...rest}
>
	{@render children()}
</thead>

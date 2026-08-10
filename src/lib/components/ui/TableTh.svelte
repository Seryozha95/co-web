<script lang="ts">
	import type { HTMLThAttributes } from 'svelte/elements';
	import type { Snippet } from 'svelte';

	type AriaSort = 'ascending' | 'descending' | 'none' | 'other';

	type Props = Omit<HTMLThAttributes, 'class' | 'children'> & {
		children: Snippet;
		class?: string;
		/** When set with onSort, renders a sortable header button. */
		sorted?: AriaSort;
		onSort?: () => void;
	};

	let {
		children,
		class: className = '',
		sorted = 'none',
		onSort,
		scope = 'col',
		...rest
	}: Props = $props();
</script>

<th
	class={['px-3 py-3', className].filter(Boolean).join(' ')}
	{scope}
	aria-sort={onSort ? sorted : undefined}
	{...rest}
>
	{#if onSort}
		<button
			type="button"
			class="font-inherit inline-flex items-center gap-1 tracking-wide text-ink-muted uppercase hover:text-ink"
			onclick={onSort}
		>
			{@render children()}
			{#if sorted === 'ascending'}
				<span aria-hidden="true">↑</span>
			{:else if sorted === 'descending'}
				<span aria-hidden="true">↓</span>
			{/if}
		</button>
	{:else}
		{@render children()}
	{/if}
</th>

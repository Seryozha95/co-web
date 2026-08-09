<script lang="ts">
	import type { Snippet } from 'svelte';

	type Props = {
		tone?: 'neutral' | 'accent' | 'success' | 'danger';
		children: Snippet;
	};

	let { tone = 'neutral', children }: Props = $props();

	const classes = $derived(
		[
			'inline-flex items-center rounded px-2 py-0.5 text-xs font-semibold tracking-wide',
			tone === 'neutral' && 'bg-surface-muted text-ink-muted',
			tone === 'accent' && 'bg-accent-soft text-accent',
			tone === 'success' && 'bg-accent-soft text-success',
			tone === 'danger' && 'bg-danger-soft text-danger'
		]
			.filter(Boolean)
			.join(' ')
	);
</script>

<span class={classes}>{@render children()}</span>

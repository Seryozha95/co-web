<script lang="ts">
	import type { Snippet } from 'svelte';

	type Props = {
		tone?: 'info' | 'danger' | 'success';
		children: Snippet;
	};

	let { tone = 'info', children }: Props = $props();

	const classes = $derived(
		[
			'rounded-md border px-3 py-2 text-sm',
			tone === 'info' && 'border-border bg-surface-muted text-ink',
			tone === 'danger' && 'border-danger/40 bg-danger-soft text-danger',
			tone === 'success' && 'border-success/30 bg-accent-soft text-success'
		]
			.filter(Boolean)
			.join(' ')
	);
</script>

<div class={classes} role="status">{@render children()}</div>

<script lang="ts">
	import type { HTMLInputAttributes } from 'svelte/elements';

	type Props = HTMLInputAttributes & {
		label: string;
		error?: string;
	};

	let { label, error, id, class: className = '', value = $bindable(''), ...rest }: Props = $props();

	const inputId = $derived(id ?? `input-${label.replace(/\s+/g, '-').toLowerCase()}`);
</script>

<label class="flex flex-col gap-1.5 text-sm" for={inputId}>
	<span class="font-medium text-ink">{label}</span>
	<input
		id={inputId}
		bind:value
		class="rounded-md border border-border bg-surface-elevated px-3 py-2 text-ink shadow-none placeholder:text-ink-muted {className}"
		aria-invalid={error ? 'true' : undefined}
		aria-describedby={error ? `${inputId}-error` : undefined}
		{...rest}
	/>
	{#if error}
		<span id={`${inputId}-error`} class="text-danger" role="alert">{error}</span>
	{/if}
</label>

<script lang="ts">
	type Props = {
		label: string;
	};

	let { label }: Props = $props();
	let theme = $state<'light' | 'dark'>('light');

	$effect(() => {
		const stored = localStorage.getItem('theme');
		const preferred =
			stored === 'dark' || stored === 'light'
				? stored
				: window.matchMedia('(prefers-color-scheme: dark)').matches
					? 'dark'
					: 'light';
		theme = preferred;
		document.documentElement.dataset.theme = preferred;
	});

	function toggle() {
		theme = theme === 'dark' ? 'light' : 'dark';
		document.documentElement.dataset.theme = theme;
		localStorage.setItem('theme', theme);
	}
</script>

<button
	type="button"
	class="rounded-md border border-border bg-surface-elevated px-2.5 py-1.5 text-xs font-semibold text-ink"
	onclick={toggle}
	aria-label={label}
>
	{theme === 'dark' ? '☀' : '☾'}
</button>

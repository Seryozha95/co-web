<script lang="ts">
	import { browser } from '$app/environment';
	import { THEME, resolveTheme, type Theme } from '$lib/theme';

	type Props = {
		label: string;
	};

	let { label }: Props = $props();
	let theme = $state<Theme>(THEME.Light);

	$effect(() => {
		if (!browser) return;
		const next = resolveTheme(
			localStorage.getItem('theme'),
			window.matchMedia('(prefers-color-scheme: dark)').matches
		);
		theme = next;
		document.documentElement.dataset.theme = next;
	});

	function toggle() {
		theme = theme === THEME.Dark ? THEME.Light : THEME.Dark;
		document.documentElement.dataset.theme = theme;
		localStorage.setItem('theme', theme);
	}
</script>

<button
	type="button"
	class="rounded-md border border-border bg-surface-elevated px-2.5 py-1.5 text-xs font-semibold text-ink"
	onclick={toggle}
	aria-label={label}
	aria-pressed={theme === THEME.Dark}
>
	{theme === THEME.Dark ? '☀' : '☾'}
</button>

<script lang="ts">
	import type { Locale } from '$lib/schemas/common';
	import { t } from '$lib/i18n';

	type Props = { lang: Locale };
	let { lang }: Props = $props();
</script>

<footer class="mt-16 border-t border-border bg-surface-muted/50">
	<div class="mx-auto flex max-w-6xl items-center justify-between px-4 py-8 text-sm text-ink-muted">
		<p>{t(lang, 'footer.copy')}</p>
		<p class="font-medium text-ink">Demo Co.</p>
	</div>
</footer>

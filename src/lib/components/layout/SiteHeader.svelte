<script lang="ts">
	import { onMount } from 'svelte';
	import type { Locale } from '$lib/schemas/common';
	import type { SessionUser } from '$lib/schemas/user';
	import { t } from '$lib/i18n';
	import ThemeToggle from '$lib/components/ui/ThemeToggle.svelte';
	import Button from '$lib/components/ui/Button.svelte';

	type Props = {
		lang: Locale;
		user: SessionUser | null;
		pathWithoutLocale: string;
	};

	let { lang, user: userProp, pathWithoutLocale }: Props = $props();

	// Prerendered pages bake `user: null` at build time — keep a live session copy.
	let user = $state<SessionUser | null>(null);

	$effect(() => {
		user = userProp;
	});

	onMount(() => {
		let cancelled = false;

		void (async () => {
			try {
				const res = await fetch('/api/session', { credentials: 'same-origin' });
				if (!res.ok || cancelled) return;
				const body = (await res.json()) as { user: SessionUser | null };
				if (!cancelled) user = body.user;
			} catch {
				// Keep server-provided user if the session probe fails.
			}
		})();

		return () => {
			cancelled = true;
		};
	});

	const otherLang = $derived(lang === 'en' ? 'de' : 'en');
	const switchHref = $derived(`/${otherLang}${pathWithoutLocale === '/' ? '' : pathWithoutLocale}`);
</script>

<a
	href="#main"
	class="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:bg-accent focus:px-3 focus:py-2 focus:text-accent-fg"
>
	{t(lang, 'nav.skip')}
</a>

<header class="border-b border-border/80 bg-surface/80 backdrop-blur">
	<div class="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4">
		<a
			href={`/${lang}`}
			class="font-display text-xl font-bold tracking-tight text-ink no-underline"
		>
			Demo Co.
		</a>
		<nav aria-label="Primary" class="flex flex-wrap items-center gap-3 text-sm font-medium">
			<a class="text-ink no-underline hover:text-accent" href={`/${lang}`}>{t(lang, 'nav.home')}</a>
			<a class="text-ink no-underline hover:text-accent" href={`/${lang}/blog`}
				>{t(lang, 'nav.blog')}</a
			>
			<a class="text-ink no-underline hover:text-accent" href={`/${lang}#pricing`}
				>{t(lang, 'nav.pricing')}</a
			>
			<a class="text-ink no-underline hover:text-accent" href={`/${lang}/search`}
				>{t(lang, 'nav.search')}</a
			>
			{#if user}
				<a class="text-ink no-underline hover:text-accent" href={`/${lang}/dashboard`}
					>{t(lang, 'nav.dashboard')}</a
				>
				<form method="POST" action={`/${lang}/logout`}>
					<button type="submit" class="text-ink hover:text-accent">{t(lang, 'nav.logout')}</button>
				</form>
			{:else}
				<Button href={`/${lang}/login`} variant="secondary">{t(lang, 'nav.login')}</Button>
			{/if}
			<a
				class="rounded-md border border-border px-2 py-1 text-xs tracking-wide text-ink uppercase no-underline"
				href={switchHref}
				hreflang={otherLang}>{otherLang}</a
			>
			<ThemeToggle label={t(lang, 'theme.toggle')} />
		</nav>
	</div>
</header>

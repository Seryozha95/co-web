<script lang="ts">
	import Seo from '$lib/components/layout/Seo.svelte';
	import Input from '$lib/components/ui/Input.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Alert from '$lib/components/ui/Alert.svelte';
	import { LoginSchema } from '$lib/schemas/user';
	import { t } from '$lib/i18n';

	let { data, form } = $props();
	const lang = $derived(data.lang);

	let email = $state('');
	let password = $state('');
	let clientError = $state('');

	$effect(() => {
		if (form?.email) email = form.email;
	});

	function onSubmit(event: SubmitEvent) {
		const parsed = LoginSchema.safeParse({ email, password });
		if (!parsed.success) {
			event.preventDefault();
			clientError = parsed.error.issues[0]?.message ?? t(lang, 'login.error');
		} else {
			clientError = '';
		}
	}
</script>

<Seo {...data.meta} />

<section class="mx-auto max-w-md px-4 py-16">
	<h1 class="font-display text-4xl font-bold">{t(lang, 'login.title')}</h1>
	<p class="mt-2 text-sm text-ink-muted">{t(lang, 'login.hint')}</p>

	<form method="POST" class="mt-8 grid gap-4" onsubmit={onSubmit}>
		{#if form?.error === 'invalid' || clientError}
			<Alert tone="danger">{clientError || t(lang, 'login.error')}</Alert>
		{/if}

		<Input
			label={t(lang, 'login.email')}
			name="email"
			type="email"
			autocomplete="username"
			bind:value={email}
			required
			error={form?.fieldErrors?.email?.[0]}
		/>
		<Input
			label={t(lang, 'login.password')}
			name="password"
			type="password"
			autocomplete="current-password"
			bind:value={password}
			required
			error={form?.fieldErrors?.password?.[0]}
		/>
		<Button type="submit">{t(lang, 'login.submit')}</Button>
	</form>
</section>

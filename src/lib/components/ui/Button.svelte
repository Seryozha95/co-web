<script lang="ts">
	import type { HTMLAnchorAttributes, HTMLButtonAttributes } from 'svelte/elements';
	import type { Snippet } from 'svelte';

	type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';

	type Shared = {
		variant?: Variant;
		class?: string;
		children: Snippet;
	};

	type ButtonAsLink = Shared &
		Omit<HTMLAnchorAttributes, 'class' | 'children'> & {
			href: string;
			type?: never;
		};

	type ButtonAsButton = Shared &
		Omit<HTMLButtonAttributes, 'class' | 'children'> & {
			href?: undefined;
		};

	type Props = ButtonAsLink | ButtonAsButton;

	let {
		variant = 'primary',
		href,
		class: className = '',
		children,
		type = 'button',
		...rest
	}: Props = $props();

	const classes = $derived(
		[
			'inline-flex items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-50',
			variant === 'primary' && 'bg-accent text-accent-fg hover:opacity-90 no-underline',
			variant === 'secondary' &&
				'bg-surface-elevated text-ink border border-border hover:bg-surface-muted no-underline',
			variant === 'ghost' && 'bg-transparent text-ink hover:bg-surface-muted no-underline',
			variant === 'danger' && 'bg-danger text-white hover:opacity-90 no-underline',
			className
		]
			.filter(Boolean)
			.join(' ')
	);
</script>

{#if href}
	<a {href} class={classes} {...rest as HTMLAnchorAttributes}>
		{@render children()}
	</a>
{:else}
	<button {type} class={classes} {...rest as HTMLButtonAttributes}>
		{@render children()}
	</button>
{/if}

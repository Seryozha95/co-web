<script lang="ts">
	type Option = { value: string; label: string };

	type Props = {
		id: string;
		label: string;
		options: Option[];
		value?: string;
		disabled?: boolean;
		onChange?: (value: string) => void;
		name?: string;
	};

	let {
		id,
		label,
		options,
		value = $bindable(''),
		disabled = false,
		onChange,
		name
	}: Props = $props();

	let open = $state(false);
	let activeIndex = $state(-1);
	let rootEl: HTMLDivElement | undefined = $state();

	const selectedLabel = $derived(
		options.find((o) => o.value === value)?.label ?? options[0]?.label ?? ''
	);

	function select(next: string) {
		value = next;
		onChange?.(next);
		open = false;
		activeIndex = -1;
	}

	function toggle() {
		if (disabled) return;
		open = !open;
		if (open) {
			activeIndex = Math.max(
				0,
				options.findIndex((o) => o.value === value)
			);
		}
	}

	function onKeydown(event: KeyboardEvent) {
		if (disabled) return;
		switch (event.key) {
			case 'ArrowDown':
				event.preventDefault();
				if (!open) open = true;
				activeIndex = activeIndex < options.length - 1 ? activeIndex + 1 : 0;
				break;
			case 'ArrowUp':
				event.preventDefault();
				if (!open) open = true;
				activeIndex = activeIndex > 0 ? activeIndex - 1 : options.length - 1;
				break;
			case 'Home':
				event.preventDefault();
				activeIndex = 0;
				break;
			case 'End':
				event.preventDefault();
				activeIndex = options.length - 1;
				break;
			case 'Enter':
			case ' ':
				event.preventDefault();
				if (!open) {
					open = true;
					activeIndex = Math.max(
						0,
						options.findIndex((o) => o.value === value)
					);
				} else if (activeIndex >= 0) {
					select(options[activeIndex].value);
				}
				break;
			case 'Escape':
				if (open) {
					event.preventDefault();
					open = false;
				}
				break;
			case 'Tab':
				open = false;
				break;
		}
	}

	function onDocPointer(event: PointerEvent) {
		if (!rootEl) return;
		if (!rootEl.contains(event.target as Node)) {
			open = false;
			activeIndex = -1;
		}
	}

	$effect(() => {
		if (!open) return;
		// Defer so the opening click does not immediately close the menu.
		const timer = setTimeout(() => {
			document.addEventListener('pointerdown', onDocPointer);
		}, 0);
		return () => {
			clearTimeout(timer);
			document.removeEventListener('pointerdown', onDocPointer);
		};
	});
</script>

<div class="relative" bind:this={rootEl}>
	{#if name}
		<input type="hidden" {name} {value} />
	{/if}
	<span class="sr-only" id={`${id}-label`}>{label}</span>
	<button
		type="button"
		{id}
		role="combobox"
		data-testid={`combobox-${id}`}
		class="flex w-full items-center justify-between rounded-md border border-border bg-surface-elevated px-3 py-2 text-left text-sm text-ink disabled:opacity-50"
		aria-haspopup="listbox"
		aria-expanded={open}
		aria-controls={`${id}-listbox`}
		aria-labelledby={`${id}-label`}
		aria-activedescendant={open && activeIndex >= 0 ? `${id}-opt-${activeIndex}` : undefined}
		{disabled}
		onclick={(e) => {
			e.stopPropagation();
			toggle();
		}}
		onkeydown={onKeydown}
	>
		<span>{selectedLabel}</span>
		<span aria-hidden="true" class="text-ink-muted">▾</span>
	</button>

	{#if open}
		<ul
			id={`${id}-listbox`}
			role="listbox"
			aria-labelledby={`${id}-label`}
			class="absolute z-20 mt-1 max-h-56 w-full overflow-auto rounded-md border border-border bg-surface-elevated py-1 shadow-lg"
		>
			{#each options as option, index (option.value)}
				<li
					id={`${id}-opt-${index}`}
					role="option"
					aria-selected={option.value === value}
					class="cursor-pointer px-3 py-2 text-sm {index === activeIndex
						? 'bg-accent-soft text-accent'
						: 'text-ink hover:bg-surface-muted'}"
					onpointerdown={(e) => {
						e.preventDefault();
						select(option.value);
					}}
				>
					{option.label}
				</li>
			{/each}
		</ul>
	{/if}
</div>

<script lang="ts">
	type Props = {
		class?: string;
	};

	let { class: className = '' }: Props = $props();
</script>

<div class="animate-pulse rounded-md bg-surface-muted {className}" aria-hidden="true"></div>

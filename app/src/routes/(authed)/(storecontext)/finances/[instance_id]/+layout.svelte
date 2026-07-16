<script lang="ts">
	import type { LayoutProps } from './$types';

	let { children, params }: LayoutProps = $props();
</script>

<svelte:head>
	<title>Finances</title>
</svelte:head>

{@render children()}

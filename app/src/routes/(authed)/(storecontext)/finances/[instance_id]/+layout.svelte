<script lang="ts">
	import type { LayoutProps } from './$types';
	import StoreNavigation from './StoreNavigation.svelte';

	let { children, params }: LayoutProps = $props();
</script>

<svelte:head>
	<title>Finances</title>
</svelte:head>

<StoreNavigation instanceId={params.instance_id}>
	{@render children()}
</StoreNavigation>

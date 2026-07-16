<script lang="ts">
	import type { LayoutProps } from './$types';
	import StoreNavigation from './StoreNavigation.svelte';

	let { children, params }: LayoutProps = $props();
</script>

<StoreNavigation instanceId={params.instance_id}>
	{@render children()}
</StoreNavigation>

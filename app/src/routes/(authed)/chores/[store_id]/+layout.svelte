<script lang="ts">
	import { getUserCtx } from '$lib/context/userContext';
	import type { LayoutProps } from './$types';

	import StoreContext from './StoreContext.svelte';
	import StoreNavigation from './StoreNavigation.svelte';

	let { children, params }: LayoutProps = $props();

	let user = getUserCtx();
</script>

<svelte:head>
	<title>Just Chores</title>
</svelte:head>

<StoreContext userId={user.id} instanceId={params.store_id}>
	<StoreNavigation instanceId={params.store_id}>
		{@render children()}
	</StoreNavigation>
</StoreContext>

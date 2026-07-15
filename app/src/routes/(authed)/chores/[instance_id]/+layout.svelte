<script lang="ts">
	import { getUserCtx } from '$lib/context/userContext';
	import type { LayoutProps } from './$types';

	import StoreContext from '$lib/components/nydelic-chores/StoreContext.svelte';
	import StoreNavigation from './StoreNavigation.svelte';

	let { children, params }: LayoutProps = $props();

	let user = getUserCtx();
</script>

<StoreContext userId={user.id} instanceId={params.instance_id}>
	<StoreNavigation instanceId={params.instance_id}>
		{@render children()}
	</StoreNavigation>
</StoreContext>

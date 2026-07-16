<script lang="ts">
	import { getUserCtx } from '$lib/context/userContext';
	import type { LayoutProps } from './$types';
	import StoreContext from '$lib/components/nydelic-chores/StoreContext.svelte';

	let { children, params }: LayoutProps = $props();

	let user = getUserCtx();
</script>

{#if params.instance_id}
	<StoreContext userId={user.id} instanceId={params.instance_id}>
		{@render children()}
	</StoreContext>
{:else}
	{@render children()}
{/if}

<script lang="ts">
	import { getUserCtx } from '#lib/context/userContext.js';
	import type { LayoutProps } from './$types';
	import StoreContext from '#lib/components/wealldo-project/StoreContext.svelte';
	import StoreNavigation from './StoreNavigation.svelte';

	let { children, params }: LayoutProps = $props();

	let user = getUserCtx();
</script>

{#if params.instance_id}
	<StoreContext userId={user.id} instanceId={params.instance_id}>
		<StoreNavigation instanceId={params.instance_id}>
			{@render children()}
		</StoreNavigation>
	</StoreContext>
{:else}
	<div class="flex h-screen items-center justify-center">
		<p>ERROR: No Instance Available</p>
	</div>
{/if}

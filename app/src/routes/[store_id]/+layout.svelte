<script lang="ts">
	import { resolve } from '$app/paths';
	import { buttonVariants } from '$lib/components/ui/button';
	import { Spinner } from '$lib/components/ui/spinner';
	import { getLoggedInUser } from '$lib/queries/user.remote';
	import { cn } from '$lib/utils';
	import type { LayoutProps } from './$types';

	import StoreContext from './StoreContext.svelte';
	import StoreNavigation from './StoreNavigation.svelte';

	let { children, params }: LayoutProps = $props();
</script>

<svelte:head>
	<title>Just Chores</title>
</svelte:head>

<svelte:boundary>
	{const user = await getLoggedInUser()}

	{#if user}
		<StoreContext userId={user.id} storeId={params.store_id}>
			<StoreNavigation storeId={params.store_id}>
				{@render children()}
			</StoreNavigation>
		</StoreContext>
	{:else}
		<div>Not logged in.</div>
	{/if}

	{#snippet pending()}
		<div class="flex flex-col items-center justify-center min-h-screen p-4 gap-4">
			<Spinner />
		</div>
	{/snippet}
	{#snippet failed()}
		<div class="flex flex-col items-center justify-center min-h-screen p-4">
			<p class="text-destructive text-sm">Failed to authenticate.</p>
			<a
				href={resolve('/')}
				class={cn(buttonVariants({ variant: 'outline', size: 'default' }), 'mt-4')}
				>Go back to Home</a
			>
		</div>
	{/snippet}
</svelte:boundary>

<script lang="ts">
	import { resolve } from '$app/paths';
	import { buttonVariants } from '$lib/components/ui/button';
	import { Spinner } from '$lib/components/ui/spinner';
	import { cn } from '$lib/utils';
	import { getShortLivedToken } from '$lib/utils/token.remote';
	import type { LayoutProps } from './$types';

	import StoreContext from './StoreContext.svelte';
	import StoreNavigation from './StoreNavigation.svelte';

	let { children, params }: LayoutProps = $props();
</script>

<svelte:head>
	<title>Just Chores</title>
</svelte:head>

<svelte:boundary>
	{const auth = await getShortLivedToken()}

	<StoreContext userId={auth.user.id} storeId={params.store_id} authToken={auth.token}>
		<StoreNavigation storeId={params.store_id}>
			{@render children()}
		</StoreNavigation>
	</StoreContext>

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

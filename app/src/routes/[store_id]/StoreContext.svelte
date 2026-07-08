<script lang="ts">
	import { PUBLIC_NUFS_SOCKET_URL } from '$env/static/public';
	import { onMount, type Snippet } from 'svelte';
	import { setupSocket, setupStore } from '@nufs/client-svelte';
	import { getStoreCtx, initStoreCtx } from '$lib/context/nydelic-chores/storeContext';
	import { resolve } from '$app/paths';
	import { buttonVariants } from '$lib/components/ui/button';
	import { cn } from '$lib/utils';
	import { Spinner } from '$lib/components/ui/spinner';

	let {
		children,
		authToken,
		userId,
		storeId
	}: {
		children: Snippet;
		authToken: string;
		storeId: string;
		userId: string;
	} = $props();

	initStoreCtx();
	const storeCtx = getStoreCtx();

	let connected = $state(false);
	let errorMessage = $state<string | null>(null);
	let subscribe = $state<null | ((instanceId: string) => void)>(null);

	let previousStoreId = $state<string | null>(null);

	// (re)subscribe to active store id
	$effect(() => {
		// on navigate $effect still runs maybe cuz of subscribe being a fn? simple optimization here to avoid resubbing
		if (storeId !== previousStoreId && subscribe) {
			previousStoreId = storeId;
			subscribe(storeId);
		}
	});

	onMount(() => {
		try {
			function onError(err?: Error) {
				console.error('Socket error:', err);
				errorMessage = err instanceof Error ? err.message : 'Socket error';
			}
			function onDisconnect() {
				console.warn('Socket disconnected');
			}

			setupSocket(
				PUBLIC_NUFS_SOCKET_URL,
				'nydelic-chores',
				onError,
				onDisconnect,
				authToken,
				storeCtx
			);
			const { subscribe: subscribeSocket } = setupStore(
				'nydelic-chores',
				{
					userId: userId
				},
				storeCtx,
				onError,
				() => {
					connected = true;
				}
			);
			subscribe = subscribeSocket;
		} catch (error) {
			console.error('Error initializing chores app:', error);
			errorMessage = error instanceof Error ? error.message : 'Failed to start chores app';
		}
	});
</script>

<svelte:head>
	<title>Just Chores</title>
</svelte:head>

{#if errorMessage}
	<div class="flex flex-col items-center justify-center min-h-screen p-4">
		<p class="text-destructive text-sm">There was an error connecting to the server.</p>
		<a
			href={resolve('/')}
			class={cn(buttonVariants({ variant: 'outline', size: 'default' }), 'mt-4')}>Go back to Home</a
		>
	</div>
{:else if !connected}
	<div class="flex flex-col items-center justify-center min-h-screen p-4 gap-4">
		<Spinner />
		<p class="text-muted-foreground font-medium animate-pulse">Joining household...</p>
	</div>
{:else}
	{@render children()}
{/if}

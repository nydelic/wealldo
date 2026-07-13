<script lang="ts">
	import { PUBLIC_NUFS_SOCKET_URL } from '$env/static/public';
	import { onMount, type Snippet } from 'svelte';
	import { setupContext } from '@nufs/client-svelte';
	import { getStoreCtx, initStoreCtx } from '$lib/context/nydelic-chores/storeContext';
	import { resolve } from '$app/paths';
	import { Button, buttonVariants } from '$lib/components/ui/button';
	import { cn } from '$lib/utils';
	import { Spinner } from '$lib/components/ui/spinner';
	import { getShortLivedToken } from '$lib/utils/token.remote';

	let {
		children,
		userId,
		storeId
	}: {
		children: Snippet;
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

	onMount(async () => {
		try {
			const { subscribe: subscribeSocket } = await setupContext({
				storeId: 'nydelic-chores',
				initialMeta: {
					userId: userId
				},
				storeCtx,
				serverOrigin: PUBLIC_NUFS_SOCKET_URL,
				buildConnectionQuery: async () => {
					const { token } = await getShortLivedToken();
					return { token };
				},
				onReject: () => {
					console.error('Socket rejected subscription');
					errorMessage = 'Failed to connect to server. Please try again later.';
				},
				onSubscribed: () => {
					connected = true;
				}
			});
			subscribe = subscribeSocket;

			storeCtx.socket().onClose(() => {
				console.warn('Socket closed');
				errorMessage = 'Connection to server lost. Please refresh the page.';
			});
			storeCtx.socket().onError((err) => {
				console.error('Socket error', err);
				errorMessage = 'Connection to server failed. Please refresh the page.';
			});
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
		<p class="text-muted-foreground text-xs">{errorMessage}</p>
		<a
			href={resolve('/')}
			class={cn(buttonVariants({ variant: 'outline', size: 'default' }), 'mt-4')}>Go back to Home</a
		>
		<Button
			type="button"
			variant="outline"
			size="default"
			class="mt-4"
			onclick={() => {
				window.location.reload();
			}}
		>
			Reload
		</Button>
	</div>
{:else if !connected}
	<div class="flex flex-col items-center justify-center min-h-screen p-4 gap-4">
		<Spinner />
		<p class="text-muted-foreground font-medium animate-pulse">Joining household...</p>
	</div>
{:else}
	{@render children()}
{/if}

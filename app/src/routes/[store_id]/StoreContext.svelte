<script lang="ts">
	import { PUBLIC_NUFS_SOCKET_URL } from '$env/static/public';
	import { onMount, type Snippet } from 'svelte';
	import { setupContext } from '@nufs/client-svelte';
	import { getStoreCtx, initStoreCtx } from '$lib/context/nydelic-chores/storeContext';
	import { resolve } from '$app/paths';
	import { buttonVariants } from '$lib/components/ui/button';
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
			function onError(err?: Error & { data?: { code: string } }) {
				console.error('Socket error:', err);
				console.error('Socket error data:', err?.data);
				errorMessage = err instanceof Error ? err.message : 'Socket error';
			}
			// function onDisconnect() {
			// 	console.warn('Socket disconnected');
			// }

			const { subscribe: subscribeSocket } = await setupContext(
				'nydelic-chores',
				{
					userId: userId
				},
				storeCtx,
				PUBLIC_NUFS_SOCKET_URL,
				async () => {
					const { token } = await getShortLivedToken();
					return { token };
				},
				onError,
				() => {
					console.debug('Socket subscribed');
					connected = true;
				}
			);
			subscribe = subscribeSocket;

			// const socket = storeCtx.socket();

			// socket.io.on('reconnect_attempt', async (attemptNumber) => {
			// 	console.log(`Reconnection attempt ${attemptNumber}. Fetching new token...`);

			// 	// const newToken = await fetchMyAwesomeToken();

			// 	await new Promise((resolve) => setTimeout(resolve, 5000)); // Simulate token fetch delay

			// 	// // Mutate the auth object directly; the manager will use this for the next handshake
			// 	// socket.auth.token = newToken;
			// });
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

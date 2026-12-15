<script lang="ts">
	import { PUBLIC_NUFS_SOCKET_URL } from '$app/env/public';
	import { onMount, type Snippet } from 'svelte';
	import { setupContext } from '@nufs/client-svelte';
	import { getStoreCtx, initStoreCtx } from '#lib/context/wealldo-project/storeContext.js';
	import { resolve } from '$app/paths';
	import { Button, buttonVariants } from '#lib/components/ui/button/index.js';
	import { cn } from '#lib/utils.js';
	import { Spinner } from '#lib/components/ui/spinner/index.js';
	import { getShortLivedToken } from '#lib/utils/token.remote.js';

	let {
		children,
		userId,
		instanceId
	}: {
		children: Snippet;
		instanceId: string;
		userId: string;
	} = $props();

	initStoreCtx();
	const storeCtx = getStoreCtx();

	let connected = $state(false);
	let errorMessage = $state<string | null>(null);

	let subscribedToInstanceId: string | null = null;
	// oxlint-disable-next-line no-unused-vars -- upstream rsvelte bug #5498 on function-type params
	let subscribeHandler: ((instanceId: string) => void) | null = null;

	$effect(() => {
		if (storeCtx.isConnected() && subscribeHandler && instanceId !== subscribedToInstanceId) {
			console.log('Subscribing to new store id', instanceId);
			subscribedToInstanceId = instanceId;
			subscribeHandler(instanceId);
		}
	});

	onMount(() => {
		try {
			setupContext({
				storeId: 'wealldo-project',
				initialMeta: { userId },
				storeCtx,
				retryCount: 20,
				serverOrigin: PUBLIC_NUFS_SOCKET_URL || window.location.origin.replace(/^http/, 'ws'),
				buildConnectionQuery: async () => {
					// cache busting query param to ensure we get a fresh token each time we connect
					const { token } = await getShortLivedToken(new Date().getTime());
					if (!token) {
						throw new Error('Failed to get short-lived token');
					}
					return { token };
				},
				onReject: () => {
					console.error('Socket rejected subscription');
					errorMessage = 'Failed to connect to server. Please try again later.';
				},
				onSubscribed: () => {
					connected = true;
				},
				onClientReady: (connectedSocket, subscribeFn) => {
					connectedSocket.onClose(() => {
						console.warn('Socket closed');
						connected = false;
					});
					connectedSocket.onOpen(() => {
						console.log('Socket opened');
						subscribeFn(instanceId);
						subscribedToInstanceId = instanceId;
						subscribeHandler = subscribeFn;
						// (re)subscribe to active store id
						errorMessage = null;
					});
					connectedSocket.onError((err) => {
						console.error('Socket error', err);
						// set timeout, to avoid flashing during reconnection
						setTimeout(() => {
							if (!storeCtx.isConnected()) {
								errorMessage = 'Connection to server failed. Please refresh the page.';
							}
						}, 500);
					});
				}
			});
		} catch (error) {
			console.error('Error initializing chores app:', error);
			errorMessage = 'Failed to start chores app';
		}
	});
</script>

{#if errorMessage}
	<div class="flex flex-col items-center justify-center min-h-screen p-4">
		<p class="text-destructive text-sm">There was an error connecting to the server.</p>
		<p class="text-muted-foreground text-xs">{errorMessage}</p>
		<a
			href={resolve('/')}
			class={cn(buttonVariants({ variant: 'outline', size: 'default' }), 'mt-4')}
		>
			Go back to Home
		</a>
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

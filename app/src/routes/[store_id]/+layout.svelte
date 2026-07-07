<script lang="ts">
	import { PUBLIC_NUFS_SOCKET_URL, PUBLIC_VAPID_KEY } from '$env/static/public';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { goto } from '$app/navigation';
	import { onMount } from 'svelte';
	import { setupSocket, setupStore } from '@nufs/client-svelte';
	import DevTools from '$lib/components/nydelic-chores/dev-tools/DevTools.svelte';
	import { getStoreCtx, initStoreCtx } from '$lib/context/nydelic-chores/storeContext';
	import { getShortLivedToken } from '$lib/utils/token.remote';
	import type { LayoutProps } from './$types';
	import {
		CheckSquare,
		Trophy,
		History as HistoryIcon,
		Settings,
		ListTodo,
		ChevronDown,
		Home
	} from '@lucide/svelte';
	import * as DropdownMenu from '$lib/components/ui/dropdown-menu';
	import { getActiveStores } from '../activeStores.remote';
	import Spinner from '$lib/components/ui/spinner/spinner.svelte';
	import { useNotifications } from '$lib/components/nydelic-chores/notifications/notification.svelte.js';
	import { BellRing } from '@lucide/svelte';
	import Button, { buttonVariants } from '$lib/components/ui/button/button.svelte';
	import * as Card from '$lib/components/ui/card';
	import { cn } from '$lib/utils';

	let { children, params }: LayoutProps = $props();

	initStoreCtx();
	const storeCtx = getStoreCtx();

	let connected = $state(false);
	let errorMessage = $state<string | null>(null);
	let isTestUser = $state(false);
	let subscribe = $state<null | ((instanceId: string) => void)>(null);

	const push = useNotifications();
	let bannerDismissed = $state(true); // default to true to prevent hydration mismatch, set in onMount

	const authPromise = getShortLivedToken();

	// (re)subscribe to active store id
	$effect(() => {
		if (params.store_id) {
			subscribe?.(params.store_id);
			localStorage.setItem('last_store_id', params.store_id);
		}
	});

	onMount(async () => {
		try {
			function onError(err?: Error) {
				console.error('Socket error:', err);
				errorMessage = err instanceof Error ? err.message : 'Socket error';
			}
			function onDisconnect() {
				console.warn('Socket disconnected');
			}
			const { token, user } = await authPromise;
			setupSocket(PUBLIC_NUFS_SOCKET_URL, 'nydelic-chores', onError, onDisconnect, token, storeCtx);
			const { subscribe: subscribeSocket } = setupStore(
				'nydelic-chores',
				user.id,
				storeCtx,
				onError,
				() => {
					connected = true;
				}
			);
			subscribe = subscribeSocket;

			isTestUser = localStorage.getItem('test_user') === '1';

			// Notifications Banner logic
			push.init();
			bannerDismissed = localStorage.getItem('notifications_banner_dismissed') === '1';
		} catch (error) {
			console.error('Error initializing chores app:', error);
			errorMessage = error instanceof Error ? error.message : 'Failed to start chores app';
		}
	});

	const navItems = [
		{ path: '/[store_id]' as const, label: 'Chores', icon: CheckSquare },
		{ path: '/[store_id]/manage' as const, label: 'Manage', icon: ListTodo },
		{ path: '/[store_id]/leaderboard' as const, label: 'Leaderboard', icon: Trophy },
		{ path: '/[store_id]/history' as const, label: 'History', icon: HistoryIcon },
		{ path: '/[store_id]/settings' as const, label: 'Settings', icon: Settings }
	];

	function isActive(href: string) {
		return page.url.pathname === href;
	}
</script>

<svelte:head>
	<title>Just Chores</title>
</svelte:head>

{#if errorMessage}
	<div class="flex flex-col items-center justify-center min-h-screen p-4">
		<p class="text-destructive text-sm">There was an error connecting to the server.</p>
		<a
			href={resolve('/')}
			onclick={() => {
				localStorage.removeItem('last_store_id');
			}}
			class={cn(buttonVariants({ variant: 'outline', size: 'default' }), 'mt-4')}>Go back to Home</a
		>
	</div>
{:else if !connected}
	<div class="flex flex-col items-center justify-center min-h-screen p-4 gap-4">
		<Spinner />
		<p class="text-muted-foreground font-medium animate-pulse">Joining household...</p>
	</div>
{:else}
	<div class="flex flex-col min-h-screen pb-20 md:pb-0 md:flex-row bg-background">
		<!-- Mobile Top Header -->
		<header
			class="md:hidden sticky top-0 z-30 bg-background/80 backdrop-blur-md border-b p-4 flex items-center justify-between"
		>
			<div class="flex-1 min-w-0 mr-4">
				{#await getActiveStores() then stores}
					{@const currentStore = stores.find((s) => s.storeId === params.store_id)}
					<DropdownMenu.Root>
						<DropdownMenu.Trigger class="flex items-center gap-1.5 group w-full text-left">
							<h1 class="text-xl font-bold leading-tight truncate">
								{currentStore?.name || 'Chores'}
							</h1>
							<ChevronDown class="w-4 h-4 text-muted-foreground" />
						</DropdownMenu.Trigger>
						<DropdownMenu.Content align="start" class="w-56">
							{#if stores.length > 1}
								<DropdownMenu.Label>Switch Project</DropdownMenu.Label>
								<DropdownMenu.Separator />
								{#each stores as store (store.storeId)}
									{#if store.storeId !== params.store_id}
										<DropdownMenu.Item
											onclick={() => goto(resolve('/[store_id]', { store_id: store.storeId }))}
										>
											{store.name || store.storeId}
										</DropdownMenu.Item>
									{/if}
								{/each}
								<DropdownMenu.Separator />
							{/if}
							<DropdownMenu.Item
								onclick={() => {
									localStorage.removeItem('last_store_id');
									goto(resolve('/'));
								}}
							>
								<Home class="w-4 h-4 mr-2" /> Back to Home
							</DropdownMenu.Item>
						</DropdownMenu.Content>
					</DropdownMenu.Root>
				{:catch}
					<h1 class="text-xl font-bold leading-tight">Chores</h1>
				{/await}
			</div>
			{#if PUBLIC_VAPID_KEY !== 'disabled'}
				<div
					class="w-2 h-2 rounded-full bg-green-500 animate-pulse"
					title="Notifications ready"
				></div>
			{/if}
		</header>

		<!-- Desktop Sidebar Nav -->
		<aside class="hidden md:flex flex-col w-64 border-r bg-muted/10 p-4 sticky top-0 h-screen">
			<div class="mb-8">
				{#await getActiveStores() then stores}
					{@const currentStore = stores.find((s) => s.storeId === params.store_id)}
					<DropdownMenu.Root>
						<DropdownMenu.Trigger
							class="flex items-center gap-2 group w-full text-left rounded-md hover:bg-muted/50 p-1 -ml-1 transition-colors"
						>
							<h1 class="text-3xl font-bold tracking-tight truncate">
								{currentStore?.name || 'Chores'}
							</h1>
							<ChevronDown
								class="w-5 h-5 text-muted-foreground opacity-50 group-hover:opacity-100 transition-opacity flex-shrink-0"
							/>
						</DropdownMenu.Trigger>
						<DropdownMenu.Content align="start" class="w-56">
							{#if stores.length > 1}
								<DropdownMenu.Label>Switch Project</DropdownMenu.Label>
								<DropdownMenu.Separator />
								{#each stores as store (store.storeId)}
									{#if store.storeId !== params.store_id}
										<DropdownMenu.Item
											onclick={() => goto(resolve('/[store_id]', { store_id: store.storeId }))}
										>
											{store.name || store.storeId}
										</DropdownMenu.Item>
									{/if}
								{/each}
								<DropdownMenu.Separator />
							{/if}
							<DropdownMenu.Item
								onclick={() => {
									localStorage.removeItem('last_store_id');
									goto(resolve('/'));
								}}
							>
								<Home class="w-4 h-4 mr-2" /> Back to Home
							</DropdownMenu.Item>
						</DropdownMenu.Content>
					</DropdownMenu.Root>
				{:catch}
					<h1 class="text-3xl font-bold tracking-tight">Chores</h1>
				{/await}
				<p class="text-xs text-muted-foreground mt-2">Manage your household chores.</p>
			</div>

			<nav class="flex-1 space-y-2">
				{#each navItems as item (item.path)}
					{@const href = resolve(item.path, { store_id: params.store_id })}
					<a
						class={cn(
							buttonVariants({ variant: isActive(href) ? 'default' : 'ghost', size: 'lg' }),
							'w-full justify-start gap-3'
						)}
						{href}
					>
						<item.icon class="w-5 h-5" />
						{item.label}
					</a>
				{/each}
			</nav>
		</aside>

		<!-- Main Content Area -->
		<main class="flex-1 flex flex-col w-full min-w-0 max-w-4xl mx-auto p-4 md:p-6 lg:p-8">
			{#if !bannerDismissed && !push.isSubscribed && push.status !== 'granted'}
				<Card.Root class="mb-6">
					<Card.Header class="pb-3">
						<Card.Title class="flex items-center gap-2">
							<BellRing class="w-4 h-4" />
							Turn on Notifications
						</Card.Title>
						<Card.Description>
							Never miss a chore and get annoyed by your roommates! Enable notifications to stay up
							to date.
						</Card.Description>
					</Card.Header>
					<Card.Footer class="flex gap-2">
						<a
							class={cn(buttonVariants({ variant: 'default', size: 'sm' }))}
							href={resolve('/[store_id]/settings', { store_id: params.store_id })}
						>
							Go to Settings
						</a>
						<Button
							variant="outline"
							size="sm"
							onclick={() => {
								bannerDismissed = true;
								localStorage.setItem('notifications_banner_dismissed', '1');
							}}
						>
							Dismiss
						</Button>
					</Card.Footer>
				</Card.Root>
			{/if}

			{@render children()}
		</main>

		<!-- Mobile Bottom Nav -->
		<nav
			class="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-background/90 backdrop-blur-md border-t pb-safe"
		>
			<div class="flex justify-around items-center h-16">
				{#each navItems as item (item.path)}
					{@const href = resolve(item.path, { store_id: params.store_id })}
					{@const active = isActive(href)}
					<Button
						variant="ghost"
						{href}
						class="flex-col h-full rounded-none gap-1 w-full {active
							? 'text-primary'
							: 'text-muted-foreground'}"
					>
						<item.icon class="w-5 h-5" />
						<span class="text-[0.65rem]">{item.label}</span>
					</Button>
				{/each}
			</div>
		</nav>

		{#if isTestUser || import.meta.env.DEV}
			<DevTools showByDefault={isTestUser} />
		{/if}
	</div>
{/if}

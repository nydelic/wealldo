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
	import getPlayerIdFromUser from '$shared/store/nydelic-chores/aggregators/getPlayerIdFromUser';
	import { getPlayerDisplayName } from '$shared/store/nydelic-chores/aggregators/getPlayerDisplayName';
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
	import { BellRing, X } from '@lucide/svelte';
	import Button from '$lib/components/ui/button/button.svelte';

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

	let didError = $state(false);

	// (re)subscribe to active store id
	$effect(() => {
		if (params.store_id) {
			subscribe?.(params.store_id);
		}
	});

	onMount(async () => {
		try {
			function onError(err?: Error) {
				console.error('Socket error:', err);
				didError = true;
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

	let roughTimeOfDay = $derived.by(() => {
		const hour = new Date().getHours();
		if (hour < 12) return 'morning';
		if (hour < 18) return 'afternoon';
		return 'evening';
	});

	let userPlayerId = $derived(
		getPlayerIdFromUser(storeCtx.meta().userId, storeCtx.obfuscatedState())
	);

	let userPlayerName = $derived(getPlayerDisplayName(userPlayerId, storeCtx.obfuscatedState()));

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
	<div class="flex flex-col items-center justify-center min-h-screen p-4 bg-muted/30">
		<h1 class="text-2xl font-bold text-destructive mb-2">Unable to open chores</h1>
		<p class="text-muted-foreground">{errorMessage}</p>
	</div>
{:else if !connected}
	<div class="flex flex-col items-center justify-center min-h-screen p-4 bg-muted/30 space-y-4">
		{#if didError}
			<p class="text-destructive text-sm">There was an error connecting to the server.</p>
			<Button
				href={resolve('/')}
				onclick={() => {
					localStorage.removeItem('last_store_id');
				}}
				variant="outline"
				class="ml-2 text-sm">Go back to Home</Button
			>
		{:else}
			<Spinner />
			<p class="text-muted-foreground font-medium animate-pulse">Joining household...</p>
		{/if}
	</div>
{:else}
	<div class="flex flex-col min-h-screen pb-20 md:pb-0 md:flex-row bg-background">
		<!-- Mobile Top Header -->
		<header
			class="md:hidden sticky top-0 z-30 bg-background/80 backdrop-blur-md border-b px-4 py-3 flex items-center justify-between"
		>
			<div class="flex-1 min-w-0 mr-4">
				<p class="text-[0.65rem] font-bold uppercase tracking-wider text-primary truncate">
					Good {roughTimeOfDay}, {userPlayerName}!
				</p>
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
											onclick={() => {
												localStorage.setItem('last_store_id', store.storeId);
												goto(resolve('/[store_id]', { store_id: store.storeId }));
											}}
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
		<aside
			class="hidden md:flex flex-col w-64 border-r bg-muted/20 min-h-screen p-4 sticky top-0 h-screen"
		>
			<div class="mb-8">
				<p class="text-[0.65rem] font-bold uppercase tracking-wider text-primary mb-1">
					Good {roughTimeOfDay}, {userPlayerName}!
				</p>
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
						class="flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors hover:bg-muted hover:text-foreground {isActive(
							href
						)
							? 'bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground'
							: 'text-muted-foreground'}"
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
				<div
					class="mb-6 rounded-lg bg-primary/10 border border-primary/20 p-4 flex items-start gap-4"
				>
					<div class="p-2 bg-primary/20 rounded-full text-primary shrink-0">
						<BellRing class="w-5 h-5" />
					</div>
					<div class="flex-1">
						<h3 class="font-semibold text-sm text-foreground">Turn on Notifications</h3>
						<p class="text-xs text-muted-foreground mt-1 mb-3">
							Never miss a chore and get annoyed by your roommates! Enable notifications to stay up
							to date.
						</p>
						<div class="flex gap-2">
							<a
								href={resolve('/[store_id]/settings', { store_id: params.store_id })}
								class="text-xs font-medium bg-primary text-primary-foreground px-3 py-1.5 rounded-md hover:bg-primary/90 transition-colors"
							>
								Go to Settings
							</a>
						</div>
					</div>
					<button
						class="text-muted-foreground hover:text-foreground p-1 shrink-0"
						aria-label="Dismiss"
						onclick={() => {
							bannerDismissed = true;
							localStorage.setItem('notifications_banner_dismissed', '1');
						}}
					>
						<X class="w-4 h-4" />
					</button>
				</div>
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
					<a
						class="flex flex-col items-center justify-center w-full h-full space-y-1 {active
							? 'text-primary'
							: 'text-muted-foreground hover:text-foreground transition-colors'}"
						{href}
					>
						<div class="relative">
							<item.icon class="w-5 h-5" />
							{#if active}
								<span
									class="absolute -bottom-2 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-primary"
								></span>
							{/if}
						</div>
						<span class="text-[0.65rem] font-medium">{item.label}</span>
					</a>
				{/each}
			</div>
		</nav>

		{#if isTestUser || import.meta.env.DEV}
			<DevTools showByDefault={isTestUser} />
		{/if}
	</div>
{/if}

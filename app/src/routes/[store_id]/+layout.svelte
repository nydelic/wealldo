<script lang="ts">
	import { PUBLIC_NUFS_SOCKET_URL, PUBLIC_VAPID_KEY } from '$env/static/public';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { onMount } from 'svelte';
	import { setupSocket, setupStore } from '@nufs/client-svelte';
	import DevTools from '$lib/components/nydelic-chores/dev-tools/DevTools.svelte';
	import { getStoreCtx, initStoreCtx } from '$lib/context/nydelic-chores/storeContext';
	import { getShortLivedToken } from '$lib/utils/token.remote';
	import type { LayoutProps } from './$types';
	import { getPlayerDisplayName } from '$shared/store/nydelic-chores/aggregators/getPlayerDisplayName';
	import getPlayerIdFromUser from '$shared/store/nydelic-chores/aggregators/getPlayerIdFromUser';
	import { Trophy, History as HistoryIcon, Settings, ListTodo, SquareCheck } from '@lucide/svelte';
	import Spinner from '$lib/components/ui/spinner/spinner.svelte';
	import { useNotifications } from '$lib/components/nydelic-chores/notifications/notification.svelte.js';
	import { BellRing } from '@lucide/svelte';
	import Button, { buttonVariants } from '$lib/components/ui/button/button.svelte';
	import * as Card from '$lib/components/ui/card';
	import { cn } from '$lib/utils';
	import * as Sidebar from '$lib/components/ui/sidebar/index.js';
	import AppSidebar from '$lib/components/nydelic-chores/nav/app-sidebar.svelte';
	import ProjectSwitcher from '$lib/components/nydelic-chores/nav/project-switcher.svelte';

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

	let roughTimeOfDay = $derived.by(() => {
		const hour = new Date().getHours();
		if (hour < 12) return 'morning';
		if (hour < 18) return 'afternoon';
		return 'evening';
	});

	let userPlayerId = $derived(
		connected ? getPlayerIdFromUser(storeCtx.meta().userId, storeCtx.obfuscatedState()) : ''
	);

	let userPlayerName = $derived(
		connected && userPlayerId ? getPlayerDisplayName(userPlayerId, storeCtx.obfuscatedState()) : ''
	);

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
		{ path: '/[store_id]' as const, label: 'Chores', icon: SquareCheck },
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
	<Sidebar.Provider>
		<AppSidebar currentStoreId={params.store_id}>
			{#each navItems as item (item.path)}
				{@const href = resolve(item.path, { store_id: params.store_id })}
				<Sidebar.MenuItem>
					<Sidebar.MenuButton isActive={isActive(href)}>
						{#snippet child({ props })}
							<a {href} {...props}>
								<item.icon class="w-5 h-5" />
								<span>{item.label}</span>
							</a>
						{/snippet}
					</Sidebar.MenuButton>
				</Sidebar.MenuItem>
			{/each}
		</AppSidebar>

		<Sidebar.Inset>
			<div class="flex flex-col min-h-screen pb-20 md:pb-0 bg-background w-full">
				<!-- Mobile Top Header -->
				<header
					class="md:hidden sticky top-0 z-30 bg-background/80 backdrop-blur-md border-b p-2 px-4 flex items-center justify-between"
				>
					<div class="flex-1 min-w-0 mr-2 -ml-2">
						<ProjectSwitcher currentStoreId={params.store_id} isMobile={true} />
					</div>
					{#if PUBLIC_VAPID_KEY !== 'disabled'}
						<div
							class="w-2 h-2 rounded-full bg-green-500 animate-pulse"
							title="Notifications ready"
						></div>
					{/if}
				</header>

				<!-- Main Content Area -->
				<main class="flex-1 flex flex-col w-full min-w-0 max-w-4xl mx-auto p-4 md:p-6 lg:p-8">
					<!-- Desktop Trigger in Main Content -->
					<div class="hidden md:flex mb-4 items-center gap-3">
						<Sidebar.Trigger class="-ms-1" />
						{#if connected && userPlayerName}
							<span class="text-sm uppercase text-primary font-bold truncate">
								Good {roughTimeOfDay}, {userPlayerName}!
							</span>
						{/if}
					</div>

					{#if !bannerDismissed && !push.isSubscribed && push.status !== 'granted'}
						<Card.Root class="mb-6">
							<Card.Header class="pb-3">
								<Card.Title class="flex items-center gap-2">
									<BellRing class="w-4 h-4" />
									Turn on Notifications
								</Card.Title>
								<Card.Description>
									Never miss a chore and get annoyed by your roommates! Enable notifications to stay
									up to date.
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
							<a
								{href}
								class={cn(
									'flex flex-col h-full justify-center items-center rounded-none gap-1 flex-1 transition-colors',
									active ? 'text-primary font-medium' : 'text-muted-foreground hover:bg-muted/50'
								)}
							>
								<item.icon class="w-5 h-5" />
								<span class="text-[0.65rem]">{item.label}</span>
							</a>
						{/each}
					</div>
				</nav>

				{#if isTestUser || import.meta.env.DEV}
					<DevTools showByDefault={isTestUser} />
				{/if}
			</div>
		</Sidebar.Inset>
	</Sidebar.Provider>
{/if}

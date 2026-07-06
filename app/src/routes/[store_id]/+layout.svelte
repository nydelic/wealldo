<script lang="ts">
	import { PUBLIC_NUFS_SOCKET_URL, PUBLIC_VAPID_KEY } from '$env/static/public';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { onMount } from 'svelte';
	import { setupSocket, setupStore } from '@nufs/client-svelte';
	import Spinner from '$lib/components/Spinner.svelte';
	import DevTools from '$lib/components/nydelic-chores/dev-tools/DevTools.svelte';
	import { getStoreCtx, initStoreCtx } from '$lib/context/nydelic-chores/storeContext';
	import { getShortLivedToken } from '$lib/utils/token.remote';
	import getPlayerIdFromUser from '$shared/store/nydelic-chores/aggregators/getPlayerIdFromUser';
	import { getPlayerDisplayName } from '$shared/store/nydelic-chores/aggregators/getPlayerDisplayName';
	import type { LayoutProps } from './$types';
	import { CheckSquare, Trophy, History as HistoryIcon, Settings } from 'lucide-svelte';

	let { children, params }: LayoutProps = $props();

	initStoreCtx();
	const storeCtx = getStoreCtx();

	let connected = $state(false);
	let errorMessage = $state<string | null>(null);
	let isTestUser = $state(false);

	let basePath = $derived(resolve('/[store_id]', { store_id: params.store_id }));
	const authPromise = getShortLivedToken();

	onMount(async () => {
		try {
			const { token, user } = await authPromise;
			setupSocket(PUBLIC_NUFS_SOCKET_URL, 'nydelic-chores', token, storeCtx);
			setupStore('nydelic-chores', user.id, params.store_id, storeCtx, () => {
				connected = true;
			});
			isTestUser = localStorage.getItem('test_user') === '1';
		} catch (error) {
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
		{ path: '/[store_id]/leaderboard' as const, label: 'Leaderboard', icon: Trophy },
		{ path: '/[store_id]/history' as const, label: 'History', icon: HistoryIcon },
		{ path: '/[store_id]/settings' as const, label: 'Settings', icon: Settings }
	];

	function isActive(href: string) {
		return page.url.pathname === href;
	}
</script>

<svelte:head>
	<title>Nydelic Chores</title>
</svelte:head>

{#if errorMessage}
	<div class="flex flex-col items-center justify-center min-h-screen p-4 bg-muted/30">
		<h1 class="text-2xl font-bold text-destructive mb-2">Unable to open chores</h1>
		<p class="text-muted-foreground">{errorMessage}</p>
	</div>
{:else if !connected}
	<div class="flex flex-col items-center justify-center min-h-screen p-4 bg-muted/30 space-y-4">
		<Spinner />
		<p class="text-muted-foreground font-medium animate-pulse">Joining household...</p>
	</div>
{:else}
	<div class="flex flex-col min-h-screen pb-20 md:pb-0 md:flex-row bg-background">
		<!-- Mobile Top Header -->
		<header
			class="md:hidden sticky top-0 z-30 bg-background/80 backdrop-blur-md border-b px-4 py-3 flex items-center justify-between"
		>
			<div>
				<p class="text-[0.65rem] font-bold uppercase tracking-wider text-primary/80">
					Good {roughTimeOfDay}, {userPlayerName}!
				</p>
				<h1 class="text-xl font-bold leading-tight">Chores</h1>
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
				<p class="text-[0.65rem] font-bold uppercase tracking-wider text-primary/80 mb-1">
					Good {roughTimeOfDay}, {userPlayerName}!
				</p>
				<h1 class="text-3xl font-bold tracking-tight">Chores</h1>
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

			{#if PUBLIC_VAPID_KEY !== 'disabled'}
				<div class="mt-auto pt-4 border-t text-xs text-muted-foreground">
					<span
						>{isTestUser || import.meta.env.DEV ? 'Dev tools enabled' : 'Notifications ready'}</span
					>
				</div>
			{/if}
		</aside>

		<!-- Main Content Area -->
		<main class="flex-1 flex flex-col w-full min-w-0 max-w-4xl mx-auto p-4 md:p-6 lg:p-8">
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
			<DevTools />
		{/if}
	</div>
{/if}

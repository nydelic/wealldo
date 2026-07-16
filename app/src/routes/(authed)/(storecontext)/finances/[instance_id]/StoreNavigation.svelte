<script lang="ts">
	import { PUBLIC_VAPID_KEY } from '$env/static/public';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { onMount, type Snippet } from 'svelte';
	import DevTools from '$lib/components/nydelic-chores/dev-tools/DevTools.svelte';
	import { getStoreCtx } from '$lib/context/nydelic-chores/storeContext';
	import { getSubscriptionsCtx } from '$lib/context/subscriptionsContext';
	import { getPlayerDisplayName } from '$shared/store/nydelic-chores/aggregators/getPlayerDisplayName';
	import getPlayerIdFromUser from '$shared/store/nydelic-chores/aggregators/getPlayerIdFromUser';
	import {
		CircleDollarSign,
		ShoppingCart,
		BellRing,
		ArrowLeftRight,
		ArrowLeft
	} from '@lucide/svelte';
	import { useNotifications } from '$lib/components/notifications/notification.svelte.js';
	import Button, { buttonVariants } from '$lib/components/ui/button/button.svelte';
	import * as Card from '$lib/components/ui/card';
	import { cn } from '$lib/utils';
	import * as Sidebar from '$lib/components/ui/sidebar/index.js';
	import AppSidebar from '$lib/components/nydelic-chores/nav/app-sidebar.svelte';
	import ProjectSwitcher from '$lib/components/nydelic-chores/nav/project-switcher.svelte';

	let {
		children,
		instanceId
	}: {
		children: Snippet;
		instanceId: string;
	} = $props();

	const storeCtx = getStoreCtx();

	let isTestUser = $state(false);

	const push = useNotifications();
	const subsCtx = getSubscriptionsCtx();
	let bannerDismissed = $state(true);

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

	onMount(() => {
		isTestUser = localStorage.getItem('test_user') === '1';
		push.init();
		bannerDismissed = localStorage.getItem('notifications_banner_dismissed') === '1';
	});

	const navItems = [
		{
			path: '/(authed)/(storecontext)/finances/[instance_id]' as const,
			label: 'Expenses',
			icon: CircleDollarSign
		},
		{
			path: '/(authed)/(storecontext)/finances/[instance_id]/shopping' as const,
			label: 'Shopping',
			icon: ShoppingCart
		},
		{
			path: '/(authed)/(storecontext)/finances/[instance_id]/settlements' as const,
			label: 'Settlements',
			icon: ArrowLeftRight
		}
	];

	function isActive(href: string) {
		return page.url.pathname === href;
	}
</script>

<Sidebar.Provider>
	<AppSidebar currentStoreId={instanceId}>
		{#each navItems as item (item.path)}
			{@const href = resolve(item.path, { instance_id: instanceId })}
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
			<header
				class="md:hidden sticky top-0 z-30 bg-background/80 backdrop-blur-md border-b p-2 px-4 flex items-center justify-between"
			>
				<a
					href={resolve('/(authed)/(storecontext)/chores/[instance_id]', {
						instance_id: instanceId
					})}
					class={cn(buttonVariants({ variant: 'ghost', size: 'icon' }), 'mr-2 shrink-0')}
				>
					<ArrowLeft class="w-5 h-5" />
				</a>
				<div class="flex-1 min-w-0 mr-2">
					<ProjectSwitcher currentStoreId={instanceId} isMobile={true} />
				</div>
				{#if PUBLIC_VAPID_KEY !== 'disabled'}
					<div
						class="w-2 h-2 rounded-full bg-green-500 animate-pulse"
						title="Notifications ready"
					></div>
				{/if}
			</header>

			<main class="flex-1 flex flex-col w-full min-w-0 max-w-4xl mx-auto p-4 md:p-6 lg:p-8">
				<div class="hidden md:flex mb-4 items-center gap-3">
					<Sidebar.Trigger class="-ms-1" />
					<a
						href={resolve('/(authed)/(storecontext)/chores/[instance_id]', {
							instance_id: instanceId
						})}
						class={cn(buttonVariants({ variant: 'ghost', size: 'sm' }), 'gap-2')}
					>
						<ArrowLeft class="w-4 h-4" /> Back to Chores
					</a>
					{#if userPlayerName}
						<span class="text-sm uppercase text-primary font-bold truncate ml-auto">
							Good {roughTimeOfDay}, {userPlayerName}!
						</span>
					{/if}
				</div>

				{#if !bannerDismissed && !subsCtx.hasPushEnabledForSession}
					<Card.Root class="mb-6">
						<Card.Header class="pb-3">
							<Card.Title class="flex items-center gap-2">
								<BellRing class="w-4 h-4" />
								Turn on Notifications
							</Card.Title>
							<Card.Description>
								Never miss an expense! Enable notifications to stay up to date.
							</Card.Description>
						</Card.Header>
						<Card.Footer class="flex gap-2">
							<a
								class={cn(buttonVariants({ variant: 'default', size: 'sm' }))}
								href={resolve('/settings')}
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

			<nav
				class="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-background/90 backdrop-blur-md border-t pb-safe"
			>
				<div class="flex justify-around items-center h-16">
					{#each navItems as item (item.path)}
						{@const href = resolve(item.path, { instance_id: instanceId })}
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
				<DevTools />
			{/if}
		</div>
	</Sidebar.Inset>
</Sidebar.Provider>

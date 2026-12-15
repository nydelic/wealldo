<script lang="ts">
	import { PUBLIC_VAPID_KEY } from '$app/env/public';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { onMount, type Snippet } from 'svelte';
	import DevTools from '#lib/components/wealldo-project/dev-tools/DevTools.svelte';
	import { getStoreCtx } from '#lib/context/wealldo-project/storeContext.js';
	import { getSubscriptionsCtx } from '#lib/context/subscriptionsContext.js';
	import { getPlayerDisplayName } from '$shared/store/wealldo-project/aggregators/getPlayerDisplayName';
	import getPlayerIdFromUser from '$shared/store/wealldo-project/aggregators/getPlayerIdFromUser';
	import Trophy from '@lucide/svelte/icons/trophy';
	import HistoryIcon from '@lucide/svelte/icons/rotate-ccw-clock';
	import Settings from '@lucide/svelte/icons/settings';
	import SquareCheck from '@lucide/svelte/icons/square-check';
	import StickyNote from '@lucide/svelte/icons/sticky-note';
	import CircleDollarSign from '@lucide/svelte/icons/circle-dollar-sign';
	import ShoppingCart from '@lucide/svelte/icons/shopping-cart';
	import ArrowLeftRight from '@lucide/svelte/icons/arrow-left-right';
	import Download from '@lucide/svelte/icons/download';
	import { useNotifications } from '#lib/components/notifications/notification.svelte.js';
	import BellRing from '@lucide/svelte/icons/bell-ring';
	import Button, { buttonVariants } from '#lib/components/ui/button/button.svelte';
	import * as Card from '#lib/components/ui/card/index.js';
	import { cn } from '#lib/utils.js';
	import * as Sidebar from '#lib/components/ui/sidebar/index.js';
	import AppSidebar from '#lib/components/wealldo-project/nav/app-sidebar.svelte';
	import ProjectSwitcher from '#lib/components/wealldo-project/nav/project-switcher.svelte';
	import InstallAppDialog from '#lib/components/wealldo-project/install/InstallAppDialog.svelte';

	let {
		children,
		instanceId
	}: {
		children: Snippet;
		instanceId: string;
	} = $props();

	const storeCtx = getStoreCtx();

	let isTestUser = $state(false);
	let isShowcase = $state(false);

	const push = useNotifications();
	const subsCtx = getSubscriptionsCtx();
	let bannerDismissed = $state(true); // default to true to prevent hydration mismatch, set in onMount
	let installInstructionsDismissed = $state(true); // default to true to prevent hydration mismatch, set in onMount

	let isStandalone = $state(true);
	let showInstallModal = $state(false);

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
		isShowcase = localStorage.getItem('showcase') === '1';

		// Notifications Banner logic
		push.init();
		bannerDismissed = localStorage.getItem('notifications_banner_dismissed') === '1';

		installInstructionsDismissed = localStorage.getItem('install_instructions_dismissed') === '1';
		isStandalone =
			window.matchMedia('(display-mode: standalone)').matches ||
			('standalone' in navigator && !!navigator.standalone);
	});

	let shouldDisplayInstallInstructions = $derived(
		!installInstructionsDismissed && !isStandalone && !isShowcase
	);

	let navItems = $derived([
		{
			path: '/(authed)/(storecontext)/chores/[instance_id]' as const,
			label: 'Chores',
			icon: SquareCheck
		},
		{
			path: '/(authed)/(storecontext)/chores/[instance_id]/corkboard' as const,
			label: 'Corkboard',
			icon: StickyNote,
			subItems: [
				{
					path: '/(authed)/(storecontext)/chores/[instance_id]/corkboard' as const,
					label: 'Corkboard',
					icon: StickyNote
				},
				{
					path: '/(authed)/(storecontext)/chores/[instance_id]/history' as const,
					label: 'History',
					icon: HistoryIcon
				},
				{
					path: '/(authed)/(storecontext)/chores/[instance_id]/leaderboard' as const,
					label: 'Leaderboard',
					icon: Trophy
				}
			]
		},
		{
			path: '/(authed)/(storecontext)/finances/[instance_id]' as const,
			label: 'Finances',
			icon: CircleDollarSign,
			subItems: [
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
			]
		},
		...(shouldDisplayInstallInstructions
			? [
					{
						path: 'install' as const,
						label: 'Install App',
						icon: Download,
						action: () => (showInstallModal = true)
					}
				]
			: []),
		{
			path: '/(authed)/(storecontext)/chores/[instance_id]/settings' as const,
			label: 'Settings',
			icon: Settings
		}
	]);

	function isActive(href: string) {
		return page.url.pathname === href;
	}
</script>

<Sidebar.Provider>
	<AppSidebar currentStoreId={instanceId}>
		{#each navItems as item (item.path)}
			{#if item.path === 'install'}
				<Sidebar.MenuItem>
					<Sidebar.MenuButton isActive={false}>
						{#snippet child({ props })}
							<button
								type="button"
								onclick={item.action}
								{...props}
								class={cn(
									props.class as string,
									'flex items-center w-full text-amber-300 hover:text-amber-200 transition-colors'
								)}
							>
								<item.icon
									class="w-5 h-5 drop-shadow-[0_0_12px_rgba(251,191,36,1)] animate-pulse"
								/>
								<span class="font-bold drop-shadow-[0_0_8px_rgba(251,191,36,0.8)]">
									{item.label}
								</span>
							</button>
						{/snippet}
					</Sidebar.MenuButton>
				</Sidebar.MenuItem>
			{:else}
				{@const href = resolve(item.path, { instance_id: instanceId })}
				{@const isItemActive = item.subItems
					? item.label === 'Finances'
						? page.url.pathname.includes('/finances')
						: item.subItems.some((subItem) =>
								isActive(resolve(subItem.path, { instance_id: instanceId }))
							)
					: isActive(href)}
				<Sidebar.MenuItem>
					<Sidebar.MenuButton isActive={isItemActive}>
						{#snippet child({ props })}
							<a {href} {...props}>
								<item.icon class="w-5 h-5" />
								<span>{item.label}</span>
							</a>
						{/snippet}
					</Sidebar.MenuButton>
					{#if item.subItems}
						<Sidebar.MenuSub>
							{#each item.subItems as subItem (subItem.path)}
								{@const subHref = resolve(subItem.path, { instance_id: instanceId })}
								<Sidebar.MenuSubItem>
									<Sidebar.MenuSubButton isActive={isActive(subHref)}>
										{#snippet child({ props })}
											<a href={subHref} {...props}>
												<subItem.icon class="w-4 h-4" />
												<span>{subItem.label}</span>
											</a>
										{/snippet}
									</Sidebar.MenuSubButton>
								</Sidebar.MenuSubItem>
							{/each}
						</Sidebar.MenuSub>
					{/if}
				</Sidebar.MenuItem>
			{/if}
		{/each}
	</AppSidebar>

	<Sidebar.Inset>
		<div class="flex flex-col min-h-screen pb-20 md:pb-0 bg-background w-full">
			<!-- Mobile Top Header -->
			<header
				class="md:hidden sticky top-0 z-30 bg-background/80 backdrop-blur-md border-b p-2 px-4 flex items-center justify-between"
			>
				<div class="flex-1 min-w-0 mr-2 -ml-2">
					<ProjectSwitcher currentStoreId={instanceId} isMobile={true} />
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
					{#if userPlayerName}
						<span class="text-sm uppercase text-primary font-bold truncate">
							Good {roughTimeOfDay}, {userPlayerName}!
						</span>
					{/if}
				</div>

				{#if !bannerDismissed && !subsCtx.hasPushEnabledForSession && !isShowcase}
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
								href={resolve('/(authed)/settings')}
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
				{#each [navItems.find((i) => i.subItems && (i.label === 'Finances' ? page.url.pathname.includes('/finances') : i.subItems.some( (sub) => isActive(resolve( sub.path, { instance_id: instanceId } )) )))] as activeNavWithSubItems (activeNavWithSubItems?.label || 'none')}
					{#if activeNavWithSubItems}
						<div class="flex justify-around items-center h-12 border-b bg-muted/30">
							{#each activeNavWithSubItems.subItems as subItem (subItem.path)}
								{@const subHref = resolve(subItem.path, { instance_id: instanceId })}
								{@const subActive = isActive(subHref)}
								<a
									href={subHref}
									class={cn(
										'flex h-full justify-center items-center gap-1 flex-1 transition-colors px-2',
										subActive
											? 'text-primary font-medium border-b-2 border-primary'
											: 'text-muted-foreground'
									)}
								>
									<subItem.icon class="w-4 h-4" />
									<span class="text-xs">{subItem.label}</span>
								</a>
							{/each}
						</div>
					{/if}
				{/each}

				<div class="flex justify-around items-center h-16">
					{#each navItems as item (item.path)}
						{#if item.path === 'install'}
							<button
								type="button"
								onclick={item.action}
								class="flex flex-col h-full justify-center items-center rounded-none gap-1 flex-1 transition-colors text-amber-300 hover:bg-muted/50 hover:text-amber-200"
							>
								<item.icon
									class="w-5 h-5 drop-shadow-[0_0_12px_rgba(251,191,36,1)] animate-pulse"
								/>
								<span class="text-[0.65rem] font-bold drop-shadow-[0_0_8px_rgba(251,191,36,0.8)]">
									{item.label}
								</span>
							</button>
						{:else}
							{@const href = resolve(item.path, { instance_id: instanceId })}
							{@const active = item.subItems
								? item.label === 'Finances'
									? page.url.pathname.includes('/finances')
									: item.subItems.some((subItem) =>
											isActive(resolve(subItem.path, { instance_id: instanceId }))
										)
								: isActive(href)}
							<a
								href={item.action ? '#' : href}
								class={cn(
									'flex flex-col h-full justify-center items-center rounded-none gap-1 flex-1 transition-colors',
									active ? 'text-primary font-medium' : 'text-muted-foreground hover:bg-muted/50'
								)}
							>
								<item.icon class="w-5 h-5" />
								<span class="text-[0.65rem]">{item.label}</span>
							</a>
						{/if}
					{/each}
				</div>
			</nav>

			{#if (isTestUser || import.meta.env.DEV) && !isShowcase}
				<DevTools />
			{/if}
		</div>
	</Sidebar.Inset>

	<InstallAppDialog
		bind:open={showInstallModal}
		onDismiss={() => {
			localStorage.setItem('install_instructions_dismissed', '1');
			installInstructionsDismissed = true;
			showInstallModal = false;
		}}
	/>
</Sidebar.Provider>

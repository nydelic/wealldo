<script lang="ts">
	import * as DropdownMenu from '$lib/components/ui/dropdown-menu/index.js';
	import * as Sidebar from '$lib/components/ui/sidebar/index.js';
	import { Check, ChevronsUpDown, Home, LayoutDashboard } from '@lucide/svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { getActiveStores } from '../../../../routes/activeStores.remote';

	import { cn } from '$lib/utils';

	let {
		currentStoreId,
		isMobile = false
	}: {
		currentStoreId: string;
		isMobile?: boolean;
	} = $props();
</script>

<Sidebar.Menu>
	<Sidebar.MenuItem>
		<DropdownMenu.Root>
			<DropdownMenu.Trigger>
				{#snippet child({ props })}
					<Sidebar.MenuButton
						size="lg"
						class={cn(
							'data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground',
							isMobile && 'hover:bg-sidebar-accent/50'
						)}
						{...props}
					>
						{#if !isMobile}
							<div
								class="bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 items-center justify-center rounded-lg"
							>
								<LayoutDashboard class="size-4" />
							</div>
						{/if}
						<div class={cn('flex flex-col gap-0.5 leading-none text-left', isMobile && 'flex-1')}>
							{#await getActiveStores() then stores}
								{@const currentStore =
									stores.find((s) => s.storeId === currentStoreId) || stores[0]}
								<span class={cn('font-semibold truncate', isMobile ? 'text-xl' : 'max-w-35')}
									>{currentStore?.name || 'Chores'}</span
								>
							{:catch}
								<span class={cn('font-semibold', isMobile && 'text-xl')}>Chores</span>
							{/await}
							{#if !isMobile}
								<span class="text-xs">Project</span>
							{/if}
						</div>
						<ChevronsUpDown class={cn('ms-auto', isMobile && 'text-muted-foreground w-4 h-4')} />
					</Sidebar.MenuButton>
				{/snippet}
			</DropdownMenu.Trigger>
			<DropdownMenu.Content class="w-(--bits-dropdown-menu-anchor-width)" align="start">
				<DropdownMenu.Label>Switch Project</DropdownMenu.Label>
				<DropdownMenu.Separator />
				{#await getActiveStores() then stores}
					{#each stores as store (store.storeId)}
						<DropdownMenu.Item
							onSelect={() => goto(resolve('/[store_id]', { store_id: store.storeId }))}
						>
							{store.name || store.storeId}
							{#if store.storeId === currentStoreId}
								<Check class="ms-auto" />
							{/if}
						</DropdownMenu.Item>
					{/each}
				{/await}
				<DropdownMenu.Separator />
				<DropdownMenu.Item
					onSelect={() => {
						localStorage.removeItem('last_store_id');
						goto(resolve('/'));
					}}
				>
					<Home class="size-4 mr-2" /> Back to Home
				</DropdownMenu.Item>
			</DropdownMenu.Content>
		</DropdownMenu.Root>
	</Sidebar.MenuItem>
</Sidebar.Menu>

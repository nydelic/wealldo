<script lang="ts">
	import * as DropdownMenu from '#lib/components/ui/dropdown-menu/index.js';
	import * as Sidebar from '#lib/components/ui/sidebar/index.js';
	import * as Dialog from '#lib/components/ui/dialog/index.js';
	import * as Field from '#lib/components/ui/field/index.js';
	import * as InputOTP from '#lib/components/ui/input-otp/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import Check from '@lucide/svelte/icons/check';
	import ChevronsUpDown from '@lucide/svelte/icons/chevrons-up-down';
	import LayoutDashboard from '@lucide/svelte/icons/layout-dashboard';
	import KeyRound from '@lucide/svelte/icons/key-round';
	import Plus from '@lucide/svelte/icons/plus';
	import Settings from '@lucide/svelte/icons/settings';
	import { goto } from '$app/navigation';
	import { onMount } from 'svelte';
	import { normalizeTimeZone } from '$shared/utils/timezone';
	import { resolve } from '$app/paths';
	import { getActiveStores } from '../../../../routes/activeStores.remote';
	import { createStore } from '../../../../routes/createStore.remote';

	import { cn } from '#lib/utils.js';
	import { Spinner } from '#lib/components/ui/spinner/index.js';

	let {
		currentStoreId,
		isMobile = false
	}: {
		currentStoreId: string;
		isMobile?: boolean;
	} = $props();

	let showCreateDialog = $state(false);
	let showJoinDialog = $state(false);
	let inviteToken = $state('');
	let detectedTimezone = $state('UTC');

	onMount(() => {
		detectedTimezone = normalizeTimeZone(Intl.DateTimeFormat().resolvedOptions().timeZone);
	});

	$effect(() => {
		if (inviteToken.length === 8) {
			const target = resolve('/invite/[token]', { token: inviteToken });
			goto(target);
		}
	});

	function handleOTPPaste(e: ClipboardEvent) {
		const text = e.clipboardData?.getData('text');
		if (text && text.includes('/invite/')) {
			const token = text.split('/invite/').pop()?.substring(0, 8);
			if (token && token.length === 8) {
				inviteToken = token;
				e.preventDefault();
			}
		}
	}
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
								<LayoutDashboard class="size-4 mr-2" />
							</div>
						{/if}
						<div class={cn('flex flex-col gap-0.5 leading-none text-left', isMobile && 'flex-1')}>
							<svelte:boundary>
								{@const activeStores = await getActiveStores()}
								{@const currentStore =
									activeStores.find((s) => s.storeId === currentStoreId) || activeStores[0]}
								<span class={cn('font-semibold truncate', isMobile ? 'text-xl' : 'max-w-35')}>
									{currentStore?.name || 'Chores'}
								</span>
								{#snippet pending()}
									<div class="flex justify-center p-4">
										<Spinner />
									</div>
								{/snippet}
								{#snippet failed()}
									<p class="text-destructive text-center p-4">Error loading active projects</p>
								{/snippet}
							</svelte:boundary>

							{#if !isMobile}
								<span class="text-xs text-muted-foreground">Chores</span>
							{/if}
						</div>
						<ChevronsUpDown class={cn('ms-auto', isMobile && 'text-muted-foreground w-4 h-4')} />
					</Sidebar.MenuButton>
				{/snippet}
			</DropdownMenu.Trigger>
			<DropdownMenu.Content class="w-(--bits-dropdown-menu-anchor-width)" align="start">
				<DropdownMenu.Label>Switch Project</DropdownMenu.Label>
				<DropdownMenu.Separator />
				<svelte:boundary>
					{@const activeStores = await getActiveStores()}
					{#each activeStores as store (store.storeId)}
						<DropdownMenu.Item
							onSelect={() =>
								goto(
									resolve('/(authed)/(storecontext)/chores/[instance_id]', {
										instance_id: store.storeId
									})
								)}
						>
							{store.name || store.storeId}
							{#if store.storeId === currentStoreId}
								<Check class="ms-auto" />
							{/if}
						</DropdownMenu.Item>
					{/each}
				</svelte:boundary>

				<DropdownMenu.Separator />
				<DropdownMenu.Item
					onSelect={(e) => {
						e.preventDefault();
						showCreateDialog = true;
					}}
				>
					<Plus class="size-4 mr-2" /> Create Project
				</DropdownMenu.Item>
				<DropdownMenu.Item
					onSelect={(e) => {
						e.preventDefault();
						showJoinDialog = true;
					}}
				>
					<KeyRound class="size-4 mr-2" /> Join via Invite
				</DropdownMenu.Item>
				<DropdownMenu.Separator />
				<DropdownMenu.Item onSelect={() => goto(resolve('/(authed)/settings'))}>
					<Settings class="size-4 mr-2" />Settings
				</DropdownMenu.Item>
			</DropdownMenu.Content>
		</DropdownMenu.Root>
	</Sidebar.MenuItem>
</Sidebar.Menu>

<Dialog.Root bind:open={showCreateDialog}>
	<Dialog.Content>
		<Dialog.Header>
			<Dialog.Title>Create New Project</Dialog.Title>
			<Dialog.Description>Give your new chore project a name.</Dialog.Description>
		</Dialog.Header>
		<form {...createStore}>
			<input {...createStore.fields.timezone.as('hidden', detectedTimezone)} />
			<Field.Group class="flex flex-col gap-4">
				<Field.Field>
					<Input {...createStore.fields.name.as('text')} placeholder="Project Name" required />
				</Field.Field>
				<Dialog.Footer>
					<Button type="button" variant="outline" onclick={() => (showCreateDialog = false)}>
						Cancel
					</Button>

					<Button type="submit" onclick={() => (showCreateDialog = false)}>Create</Button>
				</Dialog.Footer>
			</Field.Group>
		</form>
	</Dialog.Content>
</Dialog.Root>

<Dialog.Root bind:open={showJoinDialog}>
	<Dialog.Content>
		<Dialog.Header>
			<Dialog.Title>Join via Invite Code</Dialog.Title>
			<Dialog.Description>Enter the 8-character invite code to join.</Dialog.Description>
		</Dialog.Header>
		<div class="flex flex-col items-center py-4" onpastecapture={handleOTPPaste}>
			<InputOTP.Root maxlength={8} bind:value={inviteToken}>
				{#snippet children({ cells })}
					<InputOTP.Group>
						{#each cells as cell (cell)}
							<InputOTP.Slot {cell} />
						{/each}
					</InputOTP.Group>
				{/snippet}
			</InputOTP.Root>
		</div>
	</Dialog.Content>
</Dialog.Root>

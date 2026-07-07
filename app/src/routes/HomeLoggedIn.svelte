<script lang="ts">
	import { onMount } from 'svelte';
	import { getActiveStores } from './activeStores.remote';
	import { createStore } from './createStore.remote';
	import { logout } from './logout.remote';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import * as Card from '$lib/components/ui/card';
	import * as InputOTP from '$lib/components/ui/input-otp';
	import * as Field from '$lib/components/ui/field';
	import {
		Layers,
		ChevronRight,
		LayoutDashboard,
		KeyRound,
		LogOut,
		CirclePlus
	} from '@lucide/svelte';
	import { resolve } from '$app/paths';
	import { goto } from '$app/navigation';
	import Spinner from '$lib/components/ui/spinner/spinner.svelte';

	let {
		username
	}: {
		username: string;
	} = $props();

	let inviteToken = $state('');
	$effect(() => {
		if (inviteToken.length === 8) {
			const target = resolve('/invite/[token]', { token: inviteToken });
			goto(target);
		}
	});

	onMount(() => {
		const lastStoreId = localStorage.getItem('last_store_id');
		if (lastStoreId) {
			goto(resolve('/[store_id]', { store_id: lastStoreId }));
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

{#snippet createProjectForm(buttonText: string)}
	<form {...createStore}>
		<Field.Group class="flex flex-row gap-2">
			<Field.Field class="flex-1">
				<Input type="text" name="name" placeholder="Project Name" required />
			</Field.Field>
			<Field.Field class="flex-0">
				<Button type="submit">{buttonText}</Button>
			</Field.Field>
		</Field.Group>
	</form>
{/snippet}

{#snippet inviteCodeInput()}
	<div onpastecapture={handleOTPPaste}>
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
{/snippet}
<div class="container mx-auto py-10 px-4">
	<header class="mb-12">
		<h1>
			Welcome, <span>{username}</span>!
		</h1>
		<p class="text-muted-foreground">Select a project below to manage your chores and tasks.</p>
	</header>

	<svelte:boundary>
		{@const activeStores = await getActiveStores()}
		{#if activeStores.length}
			<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
				{#each activeStores as store (store.storeId)}
					<a
						href={resolve('/[store_id]', { store_id: store.storeId })}
						class="block group outline-none"
					>
						<Card.Root
							class="h-full transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:border-primary/50 group-focus-visible:ring-2 ring-primary"
						>
							<Card.Content class="flex items-center">
								<div
									class="shrink-0 w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center mr-4"
								>
									<LayoutDashboard class="w-6 h-6" />
								</div>
								<div class="flex-1 min-w-0">
									<h3 class="text-lg font-semibold truncate text-foreground mb-1">
										{store.name || store.storeId}
									</h3>
								</div>
								<ChevronRight
									class="w-5 h-5 text-muted-foreground opacity-0 -translate-x-2 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-0"
								/>
							</Card.Content>
						</Card.Root>
					</a>
				{/each}
			</div>

			<div class="grid grid-cols-1 md:grid-cols-2 gap-8 mt-12 border-t pt-8">
				<div>
					<h3 class="flex items-center gap-2 mb-4">
						<CirclePlus class="w-5 h-5 text-muted-foreground" />
						Start a new project
					</h3>
					{@render createProjectForm('Create')}
				</div>

				<div>
					<h3 class="flex items-center gap-2 mb-4">
						<KeyRound class="w-5 h-5 text-muted-foreground" />
						Join via Invite Code
					</h3>
					<div class="flex max-w-sm gap-3 mb-2">
						{@render inviteCodeInput()}
					</div>
					<p class="text-muted-foreground">Enter the 8-character code to join.</p>
				</div>
			</div>
		{:else}
			<div
				class="grid grid-cols-1 md:grid-cols-2 gap-12 max-w-4xl mx-auto text-center border p-8 rounded-xl"
			>
				<div class="flex flex-col gap-4 items-center">
					<Layers class="w-12 h-12 text-muted-foreground" />
					<p>No active projects found.</p>
					{@render createProjectForm('Create New Project')}
				</div>

				<div class="flex flex-col gap-4 items-center">
					<KeyRound class="w-12 h-12 text-muted-foreground" />
					<p>Have an invite code?</p>
					{@render inviteCodeInput()}
					<p class="text-muted-foreground">
						Enter the 8-character code to join a project or paste the invite link.
					</p>
				</div>
			</div>
		{/if}
		{#snippet pending()}
			<div class="flex justify-center p-12"><Spinner /></div>
		{/snippet}
		{#snippet failed()}
			<p class="text-destructive text-center p-8">Error loading active projects</p>
		{/snippet}
	</svelte:boundary>
	<div class="mt-16 flex justify-center">
		<form {...logout} class="w-full">
			<Field.Group>
				<Field.Field>
					<Button variant="outline" class="w-full" type="submit">
						<LogOut class="w-4 h-4 mr-2" />
						Logout
					</Button>
				</Field.Field>
			</Field.Group>
		</form>
	</div>
</div>

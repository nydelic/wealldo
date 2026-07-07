<script lang="ts">
	import { getLoggedInUser } from '$lib/queries/user.remote';
	import { getActiveStores } from './activeStores.remote';
	import { buttonVariants } from '$lib/components/ui/button';
	import { resolve } from '$app/paths';
	import Spinner from '$lib/components/ui/spinner/spinner.svelte';
	import { cn } from '$lib/utils';
	import Redirector from './Redirector.svelte';
	import { Button } from '$lib/components/ui/button';
	import * as Dialog from '$lib/components/ui/dialog';
	import * as Field from '$lib/components/ui/field';
	import * as InputOTP from '$lib/components/ui/input-otp';
	import { Input } from '$lib/components/ui/input';
	import { createStore } from './createStore.remote';
	import { logout } from './logout.remote';
	import { LogOut, Layers, CirclePlus, KeyRound } from '@lucide/svelte';
	import { goto } from '$app/navigation';

	let showCreateDialog = $state(false);
	let showJoinDialog = $state(false);
	let inviteToken = $state('');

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

<svelte:boundary>
	{@const user = await getLoggedInUser()}
	{#snippet pending()}
		<div class="flex justify-center p-12">
			<Spinner />
		</div>
	{/snippet}
	{#snippet failed()}
		<p class="text-destructive text-center p-8">Error loading logged in user</p>
	{/snippet}
	{#if user}
		<svelte:boundary>
			{@const activeStores = await getActiveStores()}
			{#snippet pending()}
				<div class="flex justify-center p-12 min-h-screen items-center">
					<Spinner />
				</div>
			{/snippet}
			{#snippet failed()}
				<p class="text-destructive text-center p-8">Error loading active projects</p>
			{/snippet}
			{#if activeStores.length > 0}
				<Redirector href={resolve('/[store_id]', { store_id: activeStores[0].storeId })} />
			{:else}
				<div class="container mx-auto py-10 px-4 min-h-[80vh] flex flex-col justify-center">
					<header class="mb-12 text-center">
						<h1 class="text-3xl font-bold mb-2">
							Welcome, <span class="text-primary">{user.username}</span>!
						</h1>
						<p class="text-muted-foreground">You don't have any active projects yet.</p>
					</header>

					<div
						class="grid grid-cols-1 md:grid-cols-2 gap-12 max-w-4xl mx-auto text-center border p-8 rounded-xl shadow-sm bg-card"
					>
						<div class="flex flex-col gap-4 items-center">
							<Layers class="w-12 h-12 text-muted-foreground" />
							<h2 class="text-xl font-semibold">Start fresh</h2>
							<p class="text-sm text-muted-foreground mb-4">
								Create a new household to manage your chores and invite your roommates.
							</p>
							<Button onclick={() => (showCreateDialog = true)} class="w-full sm:w-auto">
								<CirclePlus class="w-4 h-4 mr-2" />
								Create New Project
							</Button>
						</div>

						<div class="flex flex-col gap-4 items-center">
							<KeyRound class="w-12 h-12 text-muted-foreground" />
							<h2 class="text-xl font-semibold">Have an invite?</h2>
							<p class="text-sm text-muted-foreground mb-4">
								Enter an 8-character code or paste an invite link to join an existing household.
							</p>
							<Button
								variant="outline"
								onclick={() => (showJoinDialog = true)}
								class="w-full sm:w-auto"
							>
								<KeyRound class="w-4 h-4 mr-2" />
								Join via Invite Code
							</Button>
						</div>
					</div>

					<div class="mt-16 flex justify-center">
						<form {...logout} class="w-full max-w-xs">
							<Field.Group>
								<Field.Field>
									<Button variant="ghost" class="w-full text-muted-foreground" type="submit">
										<LogOut class="w-4 h-4 mr-2" />
										Logout
									</Button>
								</Field.Field>
							</Field.Group>
						</form>
					</div>
				</div>

				<Dialog.Root bind:open={showCreateDialog}>
					<Dialog.Content>
						<Dialog.Header>
							<Dialog.Title>Create New Project</Dialog.Title>
							<Dialog.Description>Give your new chore project a name.</Dialog.Description>
						</Dialog.Header>
						<form {...createStore}>
							<Field.Group class="flex flex-col gap-4">
								<Field.Field>
									<Input type="text" name="name" placeholder="Project Name" required />
								</Field.Field>
								<Dialog.Footer>
									<Button type="button" variant="outline" onclick={() => (showCreateDialog = false)}
										>Cancel</Button
									>
									<Button type="submit">Create</Button>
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
			{/if}
		</svelte:boundary>
	{:else}
		<div
			class="min-h-screen flex flex-col items-center justify-center text-center p-6 bg-[radial-gradient(ellipse_at_top,var(--tw-gradient-stops))] from-background via-background to-muted/50"
		>
			<div class="max-w-3xl z-10 space-y-8">
				<h1
					class="text-6xl md:text-7xl font-extrabold tracking-tighter text-transparent bg-clip-text bg-linear-to-br from-primary via-primary to-purple-600 drop-shadow-sm pb-2"
				>
					Just Chores
				</h1>
				<p class="text-xl md:text-2xl text-muted-foreground max-w-150 mx-auto leading-relaxed">
					Your ultimate chore and project management solution. Organize your household gracefully.
				</p>
				<div class="flex flex-col sm:flex-row items-center justify-center gap-4 pt-8">
					<a
						class={cn(buttonVariants({ variant: 'default', size: 'lg' }))}
						href={resolve('/login')}
					>
						Login
					</a>
					<a
						class={cn(buttonVariants({ variant: 'outline', size: 'lg' }))}
						href={resolve('/register')}
					>
						Register
					</a>
				</div>
			</div>

			<div class="absolute inset-0 z-0 overflow-hidden pointer-events-none">
				<div
					class="absolute top-[-25%] right-[-10%] w-[50%] h-[50%] rounded-full bg-primary/5 blur-3xl"
				></div>
				<div
					class="absolute top-[60%] left-[-10%] w-[50%] h-[50%] rounded-full bg-purple-500/5 blur-3xl"
				></div>
			</div>
		</div>
	{/if}
</svelte:boundary>

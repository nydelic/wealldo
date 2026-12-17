<script lang="ts">
	import { resolve } from '$app/paths';
	import Spinner from '#lib/components/ui/spinner/spinner.svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Dialog from '#lib/components/ui/dialog/index.js';
	import * as Field from '#lib/components/ui/field/index.js';
	import * as InputOTP from '#lib/components/ui/input-otp/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import Layers from '@lucide/svelte/icons/layers';
	import CirclePlus from '@lucide/svelte/icons/circle-plus';
	import KeyRound from '@lucide/svelte/icons/key-round';
	import Settings from '@lucide/svelte/icons/settings';
	import { goto } from '$app/navigation';
	import { onMount } from 'svelte';
	import { normalizeTimeZone } from '$shared/utils/timezone';
	import { getActiveStores } from '../../activeStores.remote';
	import Redirector from '../../Redirector.svelte';
	import { createStore } from '../../createStore.remote';
	import { getUserCtx } from '#lib/context/userContext.js';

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

	let user = getUserCtx();
</script>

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
		<Redirector
			href={resolve('/(authed)/(storecontext)/chores/[instance_id]', {
				instance_id: activeStores[0].storeId
			})}
		/>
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

			<div class="mt-16 flex justify-center gap-4">
				<Button
					variant="outline"
					class="w-full max-w-37.5 text-muted-foreground"
					onclick={() => goto(resolve('/(authed)/settings'))}
				>
					<Settings class="w-4 h-4 mr-2" />Settings
				</Button>
			</div>
		</div>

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

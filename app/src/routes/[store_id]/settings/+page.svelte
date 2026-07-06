<script lang="ts">
	import NotificationsToggle from '$lib/components/nydelic-chores/notifications/NotificationsToggle.svelte';
	import { getStoreCtx } from '$lib/context/nydelic-chores/storeContext';
	import getPlayerIdFromUser from '$shared/store/nydelic-chores/aggregators/getPlayerIdFromUser';
	import { getPlayerDisplayName } from '$shared/store/nydelic-chores/aggregators/getPlayerDisplayName';
	import { generateInvite } from './generateInvite.remote';
	import { emitChoreMove } from '$lib/components/nydelic-chores/chores';
	import { page } from '$app/state';
	import { Copy } from '@lucide/svelte';

	import * as Card from '$lib/components/ui/card';
	import { Input } from '$lib/components/ui/input';
	import { Button } from '$lib/components/ui/button';

	let { data } = $props();

	const storeCtx = getStoreCtx();

	let userPlayerId = $derived(
		getPlayerIdFromUser(storeCtx.meta().userId, storeCtx.obfuscatedState())
	);
	let currentNickname = $derived(getPlayerDisplayName(userPlayerId, storeCtx.obfuscatedState()));

	let nicknameInput = $state('');

	function changeNickname(event: SubmitEvent) {
		event.preventDefault();
		if (!nicknameInput.trim()) return;
		emitChoreMove(storeCtx, {
			id: 'join-project',
			data: { nickname: nicknameInput.trim() }
		});
		nicknameInput = '';
	}

	function leaveProject() {
		if (confirm('Are you sure you want to leave this project?')) {
			emitChoreMove(storeCtx, {
				id: 'leave-project',
				data: {}
			});
			// SvelteKit will handle the rest if they get disconnected or we can navigate manually
			window.location.href = '/';
		}
	}
</script>

<div class="space-y-6 max-w-2xl mx-auto">
	<Card.Root>
		<Card.Header>
			<div class="text-xs font-bold uppercase tracking-wider text-primary mb-1">Settings</div>
			<Card.Title>Notifications</Card.Title>
			<Card.Description
				>Keep the reminders button here so the page stays focused and easy to scan on mobile.</Card.Description
			>
		</Card.Header>
		<Card.Content>
			<NotificationsToggle />
		</Card.Content>
	</Card.Root>

	<Card.Root>
		<Card.Header>
			<div class="text-xs font-bold uppercase tracking-wider text-primary mb-1">Profile</div>
			<Card.Title>Change Nickname</Card.Title>
			<Card.Description
				>Your current nickname is: <strong class="text-foreground">{currentNickname}</strong
				></Card.Description
			>
		</Card.Header>
		<Card.Content>
			<form onsubmit={changeNickname} class="flex gap-3">
				<Input
					type="text"
					bind:value={nicknameInput}
					placeholder="New nickname"
					required
					class="flex-1"
				/>
				<Button type="submit">Change</Button>
			</form>
		</Card.Content>
	</Card.Root>

	<Card.Root>
		<Card.Header>
			<div class="text-xs font-bold uppercase tracking-wider text-primary mb-1">Project</div>
			<Card.Title>Invite Flatmates</Card.Title>
			<Card.Description>Generate a new invite link valid for 7 days.</Card.Description>
		</Card.Header>
		<Card.Content class="space-y-4">
			{#if data.inviteToken && data.inviteExpiresAt && data.inviteExpiresAt > Date.now()}
				<div class="space-y-2">
					<div class="flex gap-2">
						<Input
							type="text"
							readonly
							value="{window.location.origin}/invite/{data.inviteToken}"
							onclick={(e) => e.currentTarget.select()}
							class="flex-1 bg-muted/50 font-mono text-sm"
						/>
						<Button
							type="button"
							variant="secondary"
							onclick={() =>
								navigator.clipboard.writeText(
									`${window.location.origin}/invite/${data.inviteToken}`
								)}
						>
							<Copy class="w-4 h-4 mr-2" />
							Copy
						</Button>
					</div>
					<p class="text-xs text-muted-foreground">
						Valid until: {new Date(data.inviteExpiresAt).toLocaleString()}
					</p>
				</div>
			{/if}

			<form {...generateInvite}>
				<input type="hidden" name="storeId" value={page.params.store_id} />
				<Button type="submit" variant="outline" class="w-full sm:w-auto">
					{data.inviteToken ? 'Regenerate Invite Link' : 'Generate Invite Link'}
				</Button>
			</form>
		</Card.Content>
	</Card.Root>

	<Card.Root class="border-destructive/50 bg-destructive/5">
		<Card.Header>
			<div class="text-xs font-bold uppercase tracking-wider text-destructive mb-1">
				Danger Zone
			</div>
			<Card.Title class="text-destructive">Leave Project</Card.Title>
			<Card.Description
				>You will be removed from the project and lose access to all chores.</Card.Description
			>
		</Card.Header>
		<Card.Content>
			<Button variant="destructive" onclick={leaveProject}>Leave Project</Button>
		</Card.Content>
	</Card.Root>
</div>

<script lang="ts">
	import NotificationsToggle from '$lib/components/nydelic-chores/notifications/NotificationsToggle.svelte';
	import { getStoreCtx } from '$lib/context/nydelic-chores/storeContext';
	import getPlayerIdFromUser from '$shared/store/nydelic-chores/aggregators/getPlayerIdFromUser';
	import { getPlayerDisplayName } from '$shared/store/nydelic-chores/aggregators/getPlayerDisplayName';
	import { generateInvite } from './generateInvite.remote';
	import { updateProjectName } from './updateProjectName.remote';
	import { emitChoreMove } from '$lib/components/nydelic-chores/chores';
	import { page } from '$app/state';

	import * as Card from '$lib/components/ui/card';
	import { Input } from '$lib/components/ui/input';
	import { Button } from '$lib/components/ui/button';
	import * as AlertDialog from '$lib/components/ui/alert-dialog';
	import { CopyButton } from '$lib/components/ui/copy-button';
	import * as Field from '$lib/components/ui/field';

	import Spinner from '$lib/components/ui/spinner/spinner.svelte';
	import { getSettings } from './getSettings.remote';
	import { logout } from '../../logout.remote';
	import { LogOut } from '@lucide/svelte';

	const storeCtx = getStoreCtx();

	let userPlayerId = $derived(
		getPlayerIdFromUser(storeCtx.meta().userId, storeCtx.obfuscatedState())
	);
	let currentNickname = $derived(getPlayerDisplayName(userPlayerId, storeCtx.obfuscatedState()));

	let nicknameInput = $state('');
	let projectNameInput = $state('');

	let showNicknameConfirm = $state(false);
	let newNicknameToSubmit = $state('');

	function changeNickname(event: SubmitEvent) {
		event.preventDefault();
		if (!nicknameInput.trim()) return;
		newNicknameToSubmit = nicknameInput.trim();
		showNicknameConfirm = true;
	}

	let showLeaveConfirm = $state(false);
	let showRegenerateConfirm = $state(false);

	function leaveProject() {
		emitChoreMove(storeCtx, {
			id: 'leave-project',
			data: {}
		});
		// SvelteKit will handle the rest if they get disconnected or we can navigate manually
		window.location.href = '/';
	}
</script>

<svelte:boundary>
	{@const data = await getSettings({ storeId: page.params.store_id as string })}
	{#snippet pending()}
		<div class="flex justify-center p-12">
			<Spinner />
		</div>
	{/snippet}
	{#snippet failed()}
		<p class="text-center p-8">Error loading settings</p>
	{/snippet}

	<div class="space-y-6 max-w-2xl mx-auto">
		<Card.Root>
			<Card.Header>
				<Card.SectionTitle>Settings</Card.SectionTitle>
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
				<Card.SectionTitle>Profile</Card.SectionTitle>
				<Card.Title>Change Nickname</Card.Title>
				<Card.Description
					>Your current nickname is: <strong>{currentNickname}</strong></Card.Description
				>
			</Card.Header>
			<Card.Content>
				<form onsubmit={changeNickname}>
					<Field.Group class="flex flex-row gap-3">
						<Field.Field class="flex-1">
							<Input type="text" bind:value={nicknameInput} placeholder="New nickname" required />
						</Field.Field>
						<Field.Field class="flex-0">
							<Button type="submit">Change</Button>
						</Field.Field>
					</Field.Group>
				</form>
			</Card.Content>
		</Card.Root>

		<Card.Root>
			<Card.Header>
				<Card.SectionTitle>Project</Card.SectionTitle>
				<Card.Title>Change Project Name</Card.Title>
				<Card.Description
					>The current project name is: <strong>{data.projectName}</strong></Card.Description
				>
			</Card.Header>
			<Card.Content>
				<form {...updateProjectName}>
					<Field.Group class="flex flex-row gap-3">
						<input type="hidden" name="storeId" value={page.params.store_id} />
						<Field.Field class="flex-1">
							<Input
								type="text"
								name="projectName"
								bind:value={projectNameInput}
								placeholder="New project name"
								required
							/>
						</Field.Field>
						<Field.Field class="flex-0">
							<Button type="submit">Change</Button>
						</Field.Field>
					</Field.Group>
				</form>
			</Card.Content>
		</Card.Root>

		<Card.Root>
			<Card.Header>
				<Card.SectionTitle>Invite</Card.SectionTitle>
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
								class="flex-1"
							/>
							<CopyButton
								text={`${window.location.origin}/invite/${data.inviteToken}`}
								variant="ghost"
							>
								Copy
							</CopyButton>
						</div>
						<small>
							Valid until: {new Date(data.inviteExpiresAt).toLocaleString()}
						</small>
					</div>
				{/if}

				<form {...generateInvite} id="invite-form">
					<Field.Group>
						<input type="hidden" name="storeId" value={page.params.store_id} />
						<Field.Field>
							{#if data.inviteToken}
								<Button
									type="button"
									variant="outline"
									class="w-full sm:w-auto"
									onclick={() => (showRegenerateConfirm = true)}
								>
									Regenerate Invite Link
								</Button>
							{:else}
								<Button type="submit" variant="outline" class="w-full sm:w-auto">
									Generate Invite Link
								</Button>
							{/if}
						</Field.Field>
					</Field.Group>
				</form>
			</Card.Content>
		</Card.Root>

		<Card.Root>
			<Card.Header>
				<Card.SectionTitle class="text-destructive">Danger Zone</Card.SectionTitle>
				<Card.Title>Leave Project</Card.Title>
				<Card.Description
					>You will be removed from the project and lose access to all chores.</Card.Description
				>
			</Card.Header>
			<Card.Content>
				<Button variant="destructive" onclick={() => (showLeaveConfirm = true)}
					>Leave Project</Button
				>
			</Card.Content>
		</Card.Root>

		<AlertDialog.Root bind:open={showLeaveConfirm}>
			<AlertDialog.Content>
				<AlertDialog.Header>
					<AlertDialog.Title>Leave Project?</AlertDialog.Title>
					<AlertDialog.Description
						>Are you sure you want to leave this project? You will lose access to all chores and
						your data will remain in the project.</AlertDialog.Description
					>
				</AlertDialog.Header>
				<AlertDialog.Footer>
					<AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
					<AlertDialog.Action
						onclick={() => {
							showLeaveConfirm = false;
							leaveProject();
						}}>Leave Project</AlertDialog.Action
					>
				</AlertDialog.Footer>
			</AlertDialog.Content>
		</AlertDialog.Root>

		<AlertDialog.Root bind:open={showRegenerateConfirm}>
			<AlertDialog.Content>
				<AlertDialog.Header>
					<AlertDialog.Title>Regenerate Invite Link?</AlertDialog.Title>
					<AlertDialog.Description
						>This will invalidate the previous invite link. Anyone who hasn't already joined using
						the old link will not be able to join until you share the new one.</AlertDialog.Description
					>
				</AlertDialog.Header>
				<AlertDialog.Footer>
					<AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
					<AlertDialog.Action
						onclick={() => {
							showRegenerateConfirm = false;
							const form = document.getElementById('invite-form') as HTMLFormElement;
							if (form) form.requestSubmit();
						}}>Regenerate</AlertDialog.Action
					>
				</AlertDialog.Footer>
			</AlertDialog.Content>
		</AlertDialog.Root>

		<AlertDialog.Root bind:open={showNicknameConfirm}>
			<AlertDialog.Content>
				<AlertDialog.Header>
					<AlertDialog.Title>Change Nickname?</AlertDialog.Title>
					<AlertDialog.Description
						>Are you sure you want to change your nickname to "{newNicknameToSubmit}"?</AlertDialog.Description
					>
				</AlertDialog.Header>
				<AlertDialog.Footer>
					<AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
					<AlertDialog.Action
						onclick={() => {
							showNicknameConfirm = false;
							emitChoreMove(storeCtx, {
								id: 'join-project',
								data: { nickname: newNicknameToSubmit }
							});
							nicknameInput = '';
						}}>Change Nickname</AlertDialog.Action
					>
				</AlertDialog.Footer>
			</AlertDialog.Content>
		</AlertDialog.Root>

		<Card.Root>
			<Card.Header>
				<Card.SectionTitle class="text-muted-foreground">Account</Card.SectionTitle>
				<Card.Title>Logout</Card.Title>
				<Card.Description>Sign out of your account on this device.</Card.Description>
			</Card.Header>
			<Card.Content>
				<form {...logout}>
					<Field.Group>
						<Field.Field>
							<Button variant="outline" type="submit">
								<LogOut class="w-4 h-4 mr-2" />
								Logout
							</Button>
						</Field.Field>
					</Field.Group>
				</form>
			</Card.Content>
		</Card.Root>
	</div>
</svelte:boundary>

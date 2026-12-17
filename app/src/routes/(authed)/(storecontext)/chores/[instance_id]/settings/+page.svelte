<script lang="ts">
	import { getStoreCtx } from '#lib/context/wealldo-project/storeContext.js';
	import getPlayerIdFromUser from '$shared/store/wealldo-project/aggregators/getPlayerIdFromUser';
	import { getPlayerDisplayName } from '$shared/store/wealldo-project/aggregators/getPlayerDisplayName';
	import { generateInvite } from './generateInvite.remote';
	import { updateProjectName } from './updateProjectName.remote';
	import { emitChoreMove } from '#lib/components/wealldo-project/chores.js';

	import * as Card from '#lib/components/ui/card/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as AlertDialog from '#lib/components/ui/alert-dialog/index.js';
	import { CopyButton } from '#lib/components/ui/copy-button/index.js';
	import * as Field from '#lib/components/ui/field/index.js';

	import Spinner from '#lib/components/ui/spinner/spinner.svelte';
	import BuyMeACoffeeButton from '#lib/components/BuyMeACoffeeButton.svelte';
	import { getSettings } from './getSettings.remote';
	import { getSupportedTimeZones, normalizeTimeZone } from '$shared/utils/timezone';
	import { onMount } from 'svelte';
	import type { PageProps } from './$types';
	let { params }: PageProps = $props();

	const storeCtx = getStoreCtx();

	let userPlayerId = $derived(
		getPlayerIdFromUser(storeCtx.meta().userId, storeCtx.obfuscatedState())
	);
	let currentNickname = $derived(getPlayerDisplayName(userPlayerId, storeCtx.obfuscatedState()));
	const currentTimezone = $derived(normalizeTimeZone(storeCtx.obfuscatedState().timezone));

	let nicknameInput = $state('');
	let projectNameInput = $state('');
	let selectedTimezone = $state('UTC');
	let browserTimezone = $state<string | null>(null);

	onMount(() => {
		browserTimezone = normalizeTimeZone(Intl.DateTimeFormat().resolvedOptions().timeZone);
	});

	$effect(() => {
		selectedTimezone = currentTimezone;
	});

	const timezoneOptions = $derived.by(() => {
		const supported = getSupportedTimeZones();
		const extras = [currentTimezone, ...(browserTimezone ? [browserTimezone] : [])].filter(
			(tz) => !supported.includes(tz)
		);
		return [...extras, ...supported];
	});

	function saveTimezone(event: SubmitEvent) {
		event.preventDefault();
		if (!selectedTimezone || selectedTimezone === currentTimezone) return;
		emitChoreMove(storeCtx, {
			id: 'update-timezone',
			data: { timezone: selectedTimezone }
		});
	}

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
	{@const data = await getSettings({ storeId: params.instance_id })}
	{#snippet pending()}
		<div class="flex justify-center p-12">
			<Spinner />
		</div>
	{/snippet}
	{#snippet failed()}
		<p class="text-center p-8">Error loading settings</p>
	{/snippet}

	<div class="space-y-6">
		<Card.Root>
			<Card.Header>
				<Card.SectionTitle>Profile</Card.SectionTitle>
				<Card.Title>Change Nickname</Card.Title>
				<Card.Description>
					Your current nickname is: <strong>{currentNickname}</strong>
				</Card.Description>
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
				<Card.Description>
					The current project name is: <strong>{data.projectName}</strong>
				</Card.Description>
			</Card.Header>
			<Card.Content>
				<form {...updateProjectName}>
					<Field.Group class="flex flex-row gap-3">
						<input {...updateProjectName.fields.storeId.as('hidden', params.instance_id)} />
						<Field.Field class="flex-1">
							<Input
								{...updateProjectName.fields.projectName.as('text')}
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
				<Card.SectionTitle>Schedule</Card.SectionTitle>
				<Card.Title>Household Timezone</Card.Title>
				<Card.Description>
					Determines end-of-day deadlines and overdue days for everyone in this household (currently
					<strong>{currentTimezone}</strong>).
				</Card.Description>
			</Card.Header>
			<Card.Content class="space-y-3">
				<form onsubmit={saveTimezone}>
					<Field.Group class="flex flex-col sm:flex-row gap-3">
						<Field.Field class="flex-1 min-w-0">
							<select
								aria-label="Household Timezone"
								data-testid="project-timezone-select"
								bind:value={selectedTimezone}
								class="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
							>
								{#each timezoneOptions as tz (tz)}
									<option value={tz}>{tz}</option>
								{/each}
							</select>
						</Field.Field>
						<Field.Field class="flex-0">
							<Button
								type="submit"
								data-testid="save-timezone-button"
								disabled={selectedTimezone === currentTimezone}
							>
								Save Timezone
							</Button>
						</Field.Field>
					</Field.Group>
				</form>
				{#if browserTimezone && browserTimezone !== currentTimezone}
					<Button
						type="button"
						variant="ghost"
						size="sm"
						class="h-7 px-2 text-xs text-muted-foreground"
						onclick={() => (selectedTimezone = browserTimezone!)}
					>
						Use my timezone ({browserTimezone})
					</Button>
				{/if}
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
						<input {...generateInvite.fields.storeId.as('hidden', params.instance_id)} />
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
				<Card.SectionTitle>Support</Card.SectionTitle>
				<Card.Title>Support the Project</Card.Title>
				<Card.Description>
					If you like Wealldo, consider buying me a coffee to support the development!
				</Card.Description>
			</Card.Header>
			<Card.Content>
				<div class="flex">
					<BuyMeACoffeeButton />
				</div>
			</Card.Content>
		</Card.Root>

		<Card.Root>
			<Card.Header>
				<Card.SectionTitle class="text-destructive">Danger Zone</Card.SectionTitle>
				<Card.Title>Leave Project</Card.Title>
				<Card.Description>
					You will be removed from the project and lose access to all chores.
				</Card.Description>
			</Card.Header>
			<Card.Content>
				<Button variant="destructive" onclick={() => (showLeaveConfirm = true)}>
					Leave Project
				</Button>
			</Card.Content>
		</Card.Root>

		<AlertDialog.Root bind:open={showLeaveConfirm}>
			<AlertDialog.Content>
				<AlertDialog.Header>
					<AlertDialog.Title>Leave Project?</AlertDialog.Title>
					<AlertDialog.Description>
						Are you sure you want to leave this project? You will lose access to all chores and your
						data will remain in the project.
					</AlertDialog.Description>
				</AlertDialog.Header>
				<AlertDialog.Footer>
					<AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
					<AlertDialog.Action
						onclick={() => {
							showLeaveConfirm = false;
							leaveProject();
						}}
					>
						Leave Project
					</AlertDialog.Action>
				</AlertDialog.Footer>
			</AlertDialog.Content>
		</AlertDialog.Root>

		<AlertDialog.Root bind:open={showRegenerateConfirm}>
			<AlertDialog.Content>
				<AlertDialog.Header>
					<AlertDialog.Title>Regenerate Invite Link?</AlertDialog.Title>
					<AlertDialog.Description>
						This will invalidate the previous invite link. Anyone who hasn't already joined using
						the old link will not be able to join until you share the new one.
					</AlertDialog.Description>
				</AlertDialog.Header>
				<AlertDialog.Footer>
					<AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
					<AlertDialog.Action
						onclick={() => {
							showRegenerateConfirm = false;
							const form = document.getElementById('invite-form') as HTMLFormElement;
							if (form) form.requestSubmit();
						}}
					>
						Regenerate
					</AlertDialog.Action>
				</AlertDialog.Footer>
			</AlertDialog.Content>
		</AlertDialog.Root>

		<AlertDialog.Root bind:open={showNicknameConfirm}>
			<AlertDialog.Content>
				<AlertDialog.Header>
					<AlertDialog.Title>Change Nickname?</AlertDialog.Title>
					<AlertDialog.Description>
						Are you sure you want to change your nickname to "{newNicknameToSubmit}"?
					</AlertDialog.Description>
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
						}}
					>
						Change Nickname
					</AlertDialog.Action>
				</AlertDialog.Footer>
			</AlertDialog.Content>
		</AlertDialog.Root>
	</div>
</svelte:boundary>

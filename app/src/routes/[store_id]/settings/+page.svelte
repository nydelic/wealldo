<script lang="ts">
	import NotificationsToggle from '$lib/components/nydelic-chores/notifications/NotificationsToggle.svelte';
	import { getStoreCtx } from '$lib/context/nydelic-chores/storeContext';
	import getPlayerIdFromUser from '$shared/store/nydelic-chores/aggregators/getPlayerIdFromUser';
	import { getPlayerDisplayName } from '$shared/store/nydelic-chores/aggregators/getPlayerDisplayName';
	import { generateInvite } from './generateInvite.remote';
	import { emitChoreMove } from '$lib/components/nydelic-chores/chores';
	import { page } from '$app/state';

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

<section class="page-card">
	<div class="copy">
		<p class="eyebrow">Settings</p>
		<h2>Notifications</h2>
		<p>Keep the reminders button here so the page stays focused and easy to scan on mobile.</p>
	</div>
	<NotificationsToggle />
</section>

<section class="page-card">
	<div class="copy">
		<p class="eyebrow">Profile</p>
		<h2>Change Nickname</h2>
		<p>Your current nickname is: <strong>{currentNickname}</strong></p>
	</div>
	<form onsubmit={changeNickname} class="action-form">
		<input type="text" bind:value={nicknameInput} placeholder="New nickname" required />
		<button type="submit" class="action-btn">Change</button>
	</form>
</section>

<section class="page-card">
	<div class="copy">
		<p class="eyebrow">Project</p>
		<h2>Invite Flatmates</h2>
		<p>Generate a new invite link valid for 7 days.</p>
	</div>

	{#if data.inviteToken && data.inviteExpiresAt && data.inviteExpiresAt > Date.now()}
		<div class="invite-link-box">
			<input
				type="text"
				readonly
				value="{window.location.origin}/invite/{data.inviteToken}"
				onclick={(e) => e.currentTarget.select()}
			/>
			<button
				type="button"
				class="action-btn"
				onclick={() =>
					navigator.clipboard.writeText(`${window.location.origin}/invite/${data.inviteToken}`)}
			>
				Copy
			</button>
		</div>
		<p class="expiry-text">Valid until: {new Date(data.inviteExpiresAt).toLocaleString()}</p>
	{/if}

	<form {...generateInvite} class="action-form">
		<input type="hidden" name="storeId" value={page.params.store_id} />
		<button type="submit" class="action-btn">
			{data.inviteToken ? 'Regenerate Invite Link' : 'Generate Invite Link'}
		</button>
	</form>
</section>

<section class="page-card danger-zone">
	<div class="copy">
		<p class="eyebrow">Danger Zone</p>
		<h2>Leave Project</h2>
		<p>You will be removed from the project and lose access to all chores.</p>
	</div>
	<button onclick={leaveProject} class="danger-btn">Leave Project</button>
</section>

<style>
	.page-card {
		display: flex;
		flex-direction: column;
		gap: 0.85rem;
		padding: 1rem;
		border-radius: 1.25rem;
		background: rgba(255, 255, 255, 0.72);
		border: 1px solid rgba(66, 54, 39, 0.1);
		box-shadow: 0 12px 28px rgba(66, 54, 39, 0.08);
	}
	.danger-zone {
		background: rgba(255, 240, 240, 0.72);
		border-color: rgba(200, 50, 50, 0.2);
	}
	.copy {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}
	.copy h2 {
		margin: 0;
		font-size: 1.15rem;
	}
	.copy p {
		margin: 0;
		color: rgba(66, 54, 39, 0.72);
		font-size: 0.92rem;
		line-height: 1.45;
	}
	.eyebrow {
		text-transform: uppercase;
		letter-spacing: 0.14em;
		font-size: 0.68rem;
		font-weight: 700;
		color: rgba(130, 95, 49, 0.9);
	}
	.action-form {
		display: flex;
		gap: 0.5rem;
	}
	.action-form input {
		flex: 1;
		padding: 0.5rem;
		border-radius: 0.5rem;
		border: 1px solid #ccc;
	}
	.action-btn {
		padding: 0.5rem 1rem;
		border-radius: 0.5rem;
		border: none;
		background: #2f2419;
		color: white;
		cursor: pointer;
	}
	.danger-btn {
		padding: 0.5rem 1rem;
		border-radius: 0.5rem;
		border: none;
		background: #d9534f;
		color: white;
		cursor: pointer;
		align-self: flex-start;
	}
	.invite-link-box {
		display: flex;
		gap: 0.5rem;
		margin-bottom: 0.25rem;
	}
	.invite-link-box input {
		flex: 1;
		padding: 0.5rem;
		border-radius: 0.5rem;
		border: 1px solid #ccc;
		background: #f8f9fa;
		color: #333;
		font-family: monospace;
	}
	.expiry-text {
		font-size: 0.75rem;
		color: #666;
		margin-bottom: 1rem;
	}
</style>

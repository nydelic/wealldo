<script lang="ts">
	import ChoreBoard from './ChoreBoard.svelte';
	import ChoreForm from './ChoreForm.svelte';
	import ChoreLists from './ChoreLists.svelte';
	import ChooseNickname from './ChooseNickname.svelte';
	import { getStoreCtx } from '$lib/context/nydelic-chores/storeContext';
	import getPlayerIdFromUser from '$shared/store/nydelic-chores/aggregators/getPlayerIdFromUser';

	import { page } from '$app/state';
	import { resolve } from '$app/paths';

	const storeCtx = getStoreCtx();

	let userPlayerId = $derived(
		getPlayerIdFromUser(storeCtx.meta().userId, storeCtx.obfuscatedState())
	);

	let isCreateOpen = $state(false);

	function openCreateForm() {
		isCreateOpen = true;
	}

	function closeCreateForm() {
		isCreateOpen = false;
	}
</script>

{#if !userPlayerId}
	<ChooseNickname />
{:else}
	<section class="overview">
		<section class="panel panel-primary">
			<div class="panel-copy">
				<p class="eyebrow">Main</p>
				<h2>Upcoming and overdue chores</h2>
				<p>Keep the day moving with the chores that need attention now.</p>
			</div>
			<div class="panel-actions">
				<button type="button" class="action-button" onclick={openCreateForm}>Add chore</button>
			</div>
			<ChoreBoard />
			{#if isCreateOpen}
				<div class="create-sheet" role="dialog" aria-modal="true" aria-label="Create chore">
					<div class="sheet-header">
						<div>
							<p class="eyebrow">Add</p>
							<h3>New chore</h3>
						</div>
						<button type="button" class="ghost-button" onclick={closeCreateForm}>Close</button>
					</div>
					<ChoreForm />
				</div>
			{/if}
		</section>

		{#if Object.keys(storeCtx.obfuscatedState().player).length === 1}
			<section class="panel">
				<div class="panel-copy">
					<p class="eyebrow">Invite</p>
					<h2>Invite your flatmates</h2>
					<p>
						It's more fun together! Head to the settings page to generate and share an invite link.
					</p>
				</div>
				<div class="panel-actions">
					<a
						href={resolve('/[store_id]/settings', { store_id: page.params.store_id as string })}
						class="action-button"
						style="text-decoration: none;">Go to Settings</a
					>
				</div>
			</section>
		{/if}

		<section class="panel">
			<div class="panel-copy">
				<p class="eyebrow">Manage</p>
				<h2>Chore setup</h2>
				<p>Create chores and keep the lists tidy without leaving the main flow.</p>
			</div>
			<div class="manage-grid">
				<ChoreLists />
			</div>
		</section>
	</section>
{/if}

<style>
	.overview {
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}
	.panel {
		display: flex;
		flex-direction: column;
		gap: 0.85rem;
		padding: 1rem;
		border-radius: 1.25rem;
		background: rgba(255, 255, 255, 0.72);
		border: 1px solid rgba(66, 54, 39, 0.1);
		box-shadow: 0 12px 28px rgba(66, 54, 39, 0.08);
	}
	.panel-primary {
		background: linear-gradient(180deg, rgba(255, 255, 255, 0.86), rgba(247, 240, 229, 0.92));
	}
	.panel-copy {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}
	.panel-copy h2 {
		margin: 0;
		font-size: 1.15rem;
	}
	.panel-copy p {
		margin: 0;
		color: rgba(66, 54, 39, 0.72);
		font-size: 0.92rem;
		line-height: 1.45;
	}
	.panel-actions {
		display: flex;
		justify-content: flex-start;
	}
	.eyebrow {
		text-transform: uppercase;
		letter-spacing: 0.14em;
		font-size: 0.68rem;
		font-weight: 700;
		color: rgba(130, 95, 49, 0.9);
	}
	.action-button,
	.ghost-button {
		border: 0;
		border-radius: 999px;
		padding: 0.75rem 1rem;
		font: inherit;
		font-weight: 700;
		cursor: pointer;
	}
	.action-button {
		background: #2f2419;
		color: #fff;
		box-shadow: 0 10px 20px rgba(47, 36, 25, 0.15);
	}
	.ghost-button {
		background: transparent;
		color: rgba(66, 54, 39, 0.72);
		padding-inline: 0.25rem;
	}
	.create-sheet {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		padding: 0.9rem;
		border-radius: 1rem;
		background: rgba(255, 255, 255, 0.92);
		border: 1px solid rgba(66, 54, 39, 0.12);
	}
	.sheet-header {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
		align-items: center;
	}
	.sheet-header h3 {
		margin: 0;
		font-size: 1rem;
	}
	.manage-grid {
		display: grid;
		gap: 0.85rem;
	}

	@media (min-width: 48rem) {
		.panel {
			padding: 1.25rem;
		}
		.manage-grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			align-items: start;
		}
	}
</style>

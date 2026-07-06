<script lang="ts">
	function formatDate(date: string | number | Date) {
		return new Date(date).toLocaleDateString();
	}

	import { getStoreCtx } from '$lib/context/nydelic-chores/storeContext';
	import {
		getOverdueChores,
		getUpcomingChores
	} from '$shared/store/nydelic-chores/aggregators/getChoreSchedule';
	import { getPlayerDisplayName } from '$shared/store/nydelic-chores/aggregators/getPlayerDisplayName';
	import getPlayerIdFromUser from '$shared/store/nydelic-chores/aggregators/getPlayerIdFromUser';
	import { type ChoreDefinition } from '$shared/store/nydelic-chores/types/chore-definition';
	import { emitChoreMove } from './chores';
	import { MoreVertical } from '@lucide/svelte';

	const storeCtx = getStoreCtx();

	// Re-evaluated whenever the biased state changes; `now` is captured per render.
	const now = Date.now();
	const overdue = $derived(getOverdueChores(storeCtx.obfuscatedState(), now));
	const upcoming = $derived(getUpcomingChores(storeCtx.obfuscatedState(), now));

	function complete(choreId: string) {
		emitChoreMove(storeCtx, { id: 'complete-chore', data: { choreId } });
	}

	function remove(choreId: string) {
		emitChoreMove(storeCtx, { id: 'delete-chore', data: { choreId } });
	}

	let userPlayerId = $derived(
		getPlayerIdFromUser(storeCtx.meta().userId, storeCtx.obfuscatedState())
	);

	let detailedChoreId: string | null = $state(null);
	let detailedChore = $derived(
		detailedChoreId ? storeCtx.obfuscatedState().choreDefinitions[detailedChoreId] : null
	);
	let openMenuChoreId: string | null = $state(null);

	function showDetails(choreId: string) {
		if (detailedChoreId === choreId) {
			detailedChoreId = null;
			return;
		}
		detailedChoreId = choreId;
		openMenuChoreId = null;
	}

	function toggleMenu(choreId: string) {
		openMenuChoreId = openMenuChoreId === choreId ? null : choreId;
	}

	function deleteChore(choreId: string) {
		openMenuChoreId = null;
		if (!confirm('Delete this chore? This cannot be undone.')) {
			return;
		}
		remove(choreId);
	}
</script>

{#snippet choreDetails(chore: ChoreDefinition)}
	<div class="chore-details">
		<h3>{chore.name} description</h3>
		<p>{chore.description}</p>
		<h3>Checklist</h3>
		{#if chore.checklist && chore.checklist.length > 0}
			<ul class="details-checklist">
				{#each chore.checklist as item, idx (idx)}
					<li>&bullet; {item}</li>
				{/each}
			</ul>
		{:else}
			<p class="empty">No checklist items.</p>
		{/if}
		<button class="ghost" onclick={() => remove(chore.id)}>Delete chore</button>
	</div>
{/snippet}

<section class="board-section">
	<h2>Overdue</h2>
	{#if overdue.length === 0}
		<p class="empty">Nothing overdue. Nice work!</p>
	{:else}
		<ul data-testid="overdue-list">
			{#each overdue as scheduled (scheduled.chore.id)}
				<li class="chore overdue">
					<div class="chore-main">
						<strong>{scheduled.chore.name}</strong>
						<span class="meta"
							>{scheduled.chore.points} pts · due {formatDate(scheduled.dueAt as number)}</span
						>
						<span class="assignee"
							>{getPlayerDisplayName(scheduled.chore.assignee, storeCtx.obfuscatedState())}</span
						>
					</div>
					<div class="chore-actions">
						<button
							data-testid={`complete-${scheduled.chore.id}`}
							onclick={() => complete(scheduled.chore.id)}
						>
							{#if userPlayerId === scheduled.chore.assignee}
								Done
							{:else}
								Complete for {getPlayerDisplayName(
									scheduled.chore.assignee,
									storeCtx.obfuscatedState()
								)}
							{/if}
						</button>
						<div class="menu-wrap">
							<button
								class="ghost icon-button"
								type="button"
								aria-label={`More actions for ${scheduled.chore.name}`}
								onclick={() => toggleMenu(scheduled.chore.id)}
							>
								<MoreVertical size={16} />
							</button>
							{#if openMenuChoreId === scheduled.chore.id}
								<div class="menu" role="menu" aria-label={`Actions for ${scheduled.chore.name}`}>
									<button
										type="button"
										class="menu-item"
										onclick={() => showDetails(scheduled.chore.id)}
									>
										Details
									</button>
									<button
										type="button"
										class="menu-item danger"
										onclick={() => deleteChore(scheduled.chore.id)}
									>
										Delete
									</button>
								</div>
							{/if}
						</div>
					</div>
				</li>
				{#if detailedChoreId === scheduled.chore.id && detailedChore}
					{@render choreDetails(detailedChore)}
				{/if}
			{/each}
		</ul>
	{/if}

	<h2>Upcoming</h2>
	{#if upcoming.length === 0}
		<p class="empty">No upcoming chores.</p>
	{:else}
		<ul data-testid="upcoming-list">
			{#each upcoming as scheduled (scheduled.chore.id)}
				<li class="chore">
					<div class="chore-main">
						<strong>{scheduled.chore.name}</strong>
						<span class="meta"
							>{scheduled.chore.points} pts · due {formatDate(scheduled.dueAt as number)}</span
						>
						<span class="assignee"
							>{getPlayerDisplayName(scheduled.chore.assignee, storeCtx.obfuscatedState())}</span
						>
					</div>
					<div class="chore-actions">
						<button
							data-testid={`complete-${scheduled.chore.id}`}
							onclick={() => complete(scheduled.chore.id)}
						>
							{#if userPlayerId === scheduled.chore.assignee}
								Done
							{:else}
								Complete for {getPlayerDisplayName(
									scheduled.chore.assignee,
									storeCtx.obfuscatedState()
								)}
							{/if}
						</button>
						<div class="menu-wrap">
							<button
								class="ghost icon-button"
								type="button"
								aria-label={`More actions for ${scheduled.chore.name}`}
								onclick={() => toggleMenu(scheduled.chore.id)}
							>
								<MoreVertical size={16} />
							</button>
							{#if openMenuChoreId === scheduled.chore.id}
								<div class="menu" role="menu" aria-label={`Actions for ${scheduled.chore.name}`}>
									<button
										type="button"
										class="menu-item"
										onclick={() => showDetails(scheduled.chore.id)}
									>
										Details
									</button>
									<button
										type="button"
										class="menu-item danger"
										onclick={() => deleteChore(scheduled.chore.id)}
									>
										Delete
									</button>
								</div>
							{/if}
						</div>
					</div>
				</li>
				{#if detailedChoreId === scheduled.chore.id && detailedChore}
					{@render choreDetails(detailedChore)}
				{/if}
			{/each}
		</ul>
	{/if}
</section>

<style>
	.board-section {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}
	h2 {
		margin: 0.5rem 0 0;
		font-size: 1.1rem;
	}
	.empty {
		color: #777;
		font-size: 0.9rem;
		margin: 0;
	}
	ul {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
	}
	.chore {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 0.75rem;
		padding: 0.6rem 0.8rem;
		border: 1px solid #e0e0e0;
		border-radius: 0.5rem;
		background: #fff;
	}
	.chore.overdue {
		border-color: #d9534f;
		background: #fdf3f2;
	}
	.chore-main {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: 0.15rem;
	}
	.meta {
		font-size: 0.78rem;
		color: #666;
	}
	.assignee {
		font-size: 0.8rem;
		background: #f0f0f0;
		padding: 0.1rem 0.4rem;
		border-radius: 0.35rem;
	}
	.chore-actions {
		display: flex;
		gap: 0.35rem;
		align-items: center;
	}
	.menu-wrap {
		position: relative;
	}
	.menu {
		position: absolute;
		top: calc(100% + 0.35rem);
		right: 0;
		z-index: 2;
		display: flex;
		flex-direction: column;
		min-width: 8rem;
		padding: 0.35rem;
		border-radius: 0.75rem;
		background: #fff;
		border: 1px solid rgba(66, 54, 39, 0.15);
		box-shadow: 0 12px 24px rgba(66, 54, 39, 0.15);
	}
	.menu-item {
		justify-content: flex-start;
		width: 100%;
		border: 0;
		background: transparent;
		color: rgba(66, 54, 39, 0.9);
		padding: 0.55rem 0.65rem;
		border-radius: 0.5rem;
		font-size: 0.82rem;
	}
	.menu-item.danger {
		color: #b42318;
	}
	.chore-details {
		padding: 0.5rem 0.8rem;
		border: 1px solid #e0e0e0;
		border-radius: 0.5rem;
		background: #f9f9f9;
		font-size: 0.85rem;
	}
	.chore-details h3 {
		margin-top: 0;
		font-size: 0.9rem;
	}
	.details-checklist {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 0.3rem;
	}

	button {
		padding: 0.35rem 0.7rem;
		border-radius: 0.35rem;
		border: 1px solid #2c2c2c;
		background: #2c2c2c;
		color: white;
		cursor: pointer;
		font-size: 0.8rem;
	}
	button.ghost {
		background: transparent;
		color: #2c2c2c;
	}
	.icon-button {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 2rem;
		height: 2rem;
		padding: 0;
		border-radius: 999px;
	}
	.icon-button :global(svg) {
		display: block;
	}
	button.menu-item:hover,
	button.menu-item:focus-visible {
		background: rgba(44, 44, 44, 0.06);
	}
	button.menu-item.danger:hover,
	button.menu-item.danger:focus-visible {
		background: rgba(180, 35, 24, 0.08);
	}

	@media (max-width: 40rem) {
		.chore-actions {
			flex-wrap: wrap;
			justify-content: flex-end;
		}
		.menu {
			right: auto;
			left: 0;
		}
	}
</style>

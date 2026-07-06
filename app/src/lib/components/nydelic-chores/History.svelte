<script lang="ts">
	import { getStoreCtx } from '$lib/context/nydelic-chores/storeContext';
	import { getRecentCompletions } from '$shared/store/nydelic-chores/aggregators/getRecentCompletions';
	import { formatDate } from './chores';
	import { getPlayerDisplayName } from '$shared/store/nydelic-chores/aggregators/getPlayerDisplayName';
	import getPlayerIdFromUser from '$shared/store/nydelic-chores/aggregators/getPlayerIdFromUser';

	const storeCtx = getStoreCtx();
	const completions = $derived(getRecentCompletions(storeCtx.obfuscatedState(), 10));

	let userPlayerId = $derived(
		getPlayerIdFromUser(storeCtx.meta().userId, storeCtx.obfuscatedState())
	);
</script>

<section class="history">
	<div class="header">
		<h2>Recent activity</h2>
		<p>Latest completions and the points they awarded.</p>
	</div>
	{#if completions.length === 0}
		<p class="empty">No chores completed yet.</p>
	{:else}
		<ul data-testid="history-list" class="feed">
			{#each completions as completion (completion.id)}
				<li class="item">
					<div class="item-top">
						<div class="name-block">
							<strong
								>{getPlayerDisplayName(completion.playerId, storeCtx.obfuscatedState())}</strong
							>
							<span class="action">completed</span>
							<em>{completion.choreName}</em>
						</div>
						<span class="points">+{completion.pointsAwarded} pts</span>
					</div>
					<div class="item-bottom">
						{#if userPlayerId !== completion.assigneeId}
							<span>
								for <strong
									>{getPlayerDisplayName(completion.assigneeId, storeCtx.obfuscatedState())}</strong
								>
							</span>
						{/if}
						<span class="meta">{formatDate(completion.completedAt)}</span>
					</div>
				</li>
			{/each}
		</ul>
	{/if}
</section>

<style>
	.history {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}
	.header {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}
	.header h2 {
		margin: 0;
		font-size: 1.15rem;
	}
	.header p {
		margin: 0;
		font-size: 0.92rem;
		color: rgba(66, 54, 39, 0.72);
		line-height: 1.45;
	}
	.empty {
		color: rgba(66, 54, 39, 0.68);
		font-size: 0.92rem;
		margin: 0;
	}
	.feed {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 0.55rem;
	}
	.item {
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
		padding: 0.85rem 0.9rem;
		border-radius: 1rem;
		background: rgba(255, 255, 255, 0.94);
		border: 1px solid rgba(66, 54, 39, 0.12);
		box-shadow: 0 8px 20px rgba(66, 54, 39, 0.06);
	}
	.item-top {
		display: flex;
		justify-content: space-between;
		gap: 0.75rem;
		align-items: flex-start;
	}
	.name-block {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 0.35rem;
		align-items: baseline;
		min-width: 0;
	}
	.name-block strong {
		font-size: 0.96rem;
	}
	.action {
		color: rgba(66, 54, 39, 0.72);
	}
	.item em {
		font-style: normal;
		font-weight: 700;
	}
	.points {
		white-space: nowrap;
		padding: 0.3rem 0.55rem;
		border-radius: 999px;
		background: rgba(47, 36, 25, 0.08);
		color: #2f2419;
		font-weight: 800;
		font-size: 0.82rem;
		flex: 0 0 auto;
	}
	.item-bottom {
		display: flex;
		justify-content: space-between;
		gap: 0.75rem;
		align-items: center;
		font-size: 0.82rem;
		color: rgba(66, 54, 39, 0.72);
	}
	.meta {
		white-space: nowrap;
	}

	@media (max-width: 40rem) {
		.item-top,
		.item-bottom {
			flex-direction: column;
			align-items: flex-start;
		}
		.points {
			align-self: flex-start;
		}
	}
</style>

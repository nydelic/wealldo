<script lang="ts">
	import { getStoreCtx } from '$lib/context/nydelic-chores/storeContext';
	import { getLeaderboard } from '$shared/store/nydelic-chores/aggregators/getLeaderboard';

	const storeCtx = getStoreCtx();
	const entries = $derived(getLeaderboard(storeCtx.obfuscatedState()));
</script>

<section class="leaderboard">
	<div class="header">
		<h2>Leaderboard</h2>
		<p>Points earned this week across the household.</p>
	</div>
	<ol data-testid="leaderboard" class="list">
		{#each entries as entry, index (entry.playerId)}
			<li class="card">
				<div class="rank">#{index + 1}</div>
				<div class="details">
					<span class="name">{entry.player.displayName}</span>
					<span class="label">Household score</span>
				</div>
				<span class="points" data-testid={`points-${entry.playerId}`}
					>{entry.player.points} pts</span
				>
			</li>
		{/each}
	</ol>
</section>

<style>
	.leaderboard {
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
	.list {
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 0.55rem;
		list-style: none;
	}
	.card {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		padding: 0.85rem 0.9rem;
		border-radius: 1rem;
		background: rgba(255, 255, 255, 0.94);
		border: 1px solid rgba(66, 54, 39, 0.12);
		box-shadow: 0 8px 20px rgba(66, 54, 39, 0.06);
	}
	.rank {
		min-width: 2.4rem;
		height: 2.4rem;
		border-radius: 999px;
		display: grid;
		place-items: center;
		background: #2f2419;
		color: #fff;
		font-size: 0.84rem;
		font-weight: 800;
		flex: 0 0 auto;
	}
	.details {
		display: flex;
		flex-direction: column;
		gap: 0.2rem;
		min-width: 0;
		flex: 1;
	}
	.name {
		font-weight: 800;
		font-size: 0.98rem;
		line-height: 1.2;
	}
	.label {
		font-size: 0.76rem;
		color: rgba(66, 54, 39, 0.68);
	}
	.points {
		font-weight: 800;
		font-size: 1rem;
		white-space: nowrap;
		padding: 0.35rem 0.65rem;
		border-radius: 999px;
		background: rgba(47, 36, 25, 0.08);
		color: #2f2419;
	}

	@media (max-width: 40rem) {
		.card {
			align-items: flex-start;
			flex-wrap: wrap;
		}
		.points {
			margin-left: auto;
		}
	}
</style>

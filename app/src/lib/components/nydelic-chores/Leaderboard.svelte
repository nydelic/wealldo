<script lang="ts">
	import { getStoreCtx } from '$lib/context/nydelic-chores/storeContext';
	import { getLeaderboard } from '$shared/store/nydelic-chores/aggregators/getLeaderboard';

	import * as Card from '$lib/components/ui/card';
	import { Badge } from '$lib/components/ui/badge';

	const storeCtx = getStoreCtx();
	const entries = $derived(getLeaderboard(storeCtx.obfuscatedState()));
</script>

<div class="space-y-4">
	<div>
		<h2 class="text-xl font-bold">Leaderboard</h2>
		<p class="text-sm text-muted-foreground">Points earned this week across the household.</p>
	</div>

	<div data-testid="leaderboard" class="space-y-3">
		{#each entries as entry, index (entry.playerId)}
			<Card.Root class={index === 0 ? 'border-primary/50 shadow-sm ring-1 ring-primary/20' : ''}>
				<Card.Content class="p-4 flex items-center gap-4">
					<div
						class="flex items-center justify-center w-9 h-9 rounded-full bg-primary/10 text-primary font-bold text-sm shrink-0 border border-primary/20"
					>
						#{index + 1}
					</div>
					<div class="flex-1 min-w-0">
						<p class="font-bold truncate text-[1.05rem]">{entry.player.displayName}</p>
						<p class="text-xs text-muted-foreground uppercase tracking-wider font-medium">
							Household score
						</p>
					</div>
					<Badge
						variant="secondary"
						class="shrink-0 font-bold px-3 py-1 text-sm"
						data-testid={`points-${entry.playerId}`}
					>
						{entry.player.points} pts
					</Badge>
				</Card.Content>
			</Card.Root>
		{/each}
	</div>
</div>

<script lang="ts">
	import { getStoreCtx } from '$lib/context/nydelic-chores/storeContext';
	import { getRecentHistory } from '$shared/store/nydelic-chores/aggregators/getRecentHistory';
	import { formatDate } from './chores';
	import { getPlayerDisplayName } from '$shared/store/nydelic-chores/aggregators/getPlayerDisplayName';
	import getPlayerIdFromUser from '$shared/store/nydelic-chores/aggregators/getPlayerIdFromUser';

	import * as Card from '$lib/components/ui/card';
	import { Badge } from '$lib/components/ui/badge';

	const storeCtx = getStoreCtx();
	const historyEvents = $derived(getRecentHistory(storeCtx.obfuscatedState(), 10));

	let userPlayerId = $derived(
		getPlayerIdFromUser(storeCtx.meta().userId, storeCtx.obfuscatedState())
	);
</script>

<div class="space-y-4">
	{#if historyEvents.length === 0}
		<Card.Root class="bg-muted/30 border-dashed">
			<Card.Content class="p-6 text-center text-muted-foreground">No recent activity.</Card.Content>
		</Card.Root>
	{:else}
		<div data-testid="history-list" class="space-y-3">
			{#each historyEvents as event (event.id)}
				{#if event.kind === 'completion'}
					<Card.Root>
						<Card.Content>
							<div class="flex justify-between items-start gap-4">
								<div class="space-y-1">
									<div class="text-sm">
										<span class="font-bold"
											>{getPlayerDisplayName(event.playerId, storeCtx.obfuscatedState())}</span
										>
										<span class="text-muted-foreground"> completed </span>
										<span class="font-semibold">{event.choreName}</span>
									</div>
									<div class="text-xs text-muted-foreground flex flex-wrap items-center gap-1">
										{#if userPlayerId !== event.assigneeId}
											<span>
												for <span class="font-medium text-foreground"
													>{getPlayerDisplayName(
														event.assigneeId,
														storeCtx.obfuscatedState()
													)}</span
												> &bull;
											</span>
										{/if}
										<span>{formatDate(event.completedAt)}</span>
									</div>
								</div>
								<Badge variant="secondary" class="shrink-0 whitespace-nowrap"
									>+{event.pointsAwarded} pts</Badge
								>
							</div>
						</Card.Content>
					</Card.Root>
				{:else if event.kind === 'annoy'}
					<div
						class="flex flex-col sm:flex-row sm:items-center justify-between py-2.5 px-4 rounded-lg bg-muted/40 text-sm gap-1 border border-destructive/20"
					>
						<div>
							<span class="font-bold text-destructive"
								>🚨 {getPlayerDisplayName(event.actorPlayerId, storeCtx.obfuscatedState())}</span
							>
							<span class="text-muted-foreground"> reminded </span>
							<span class="font-bold"
								>{getPlayerDisplayName(event.targetPlayerId, storeCtx.obfuscatedState())}</span
							>
							<span class="text-muted-foreground"> to do their chore!</span>
						</div>
						<span class="text-xs text-muted-foreground whitespace-nowrap"
							>{formatDate(event.timestamp)}</span
						>
					</div>
				{:else}
					<div
						class="flex flex-col sm:flex-row sm:items-center justify-between py-2.5 px-4 rounded-lg bg-muted/40 text-sm gap-1"
					>
						<div>
							<span class="font-bold">{event.nickname}</span>
							{#if event.kind === 'join'}
								<span class="text-muted-foreground"> joined the household</span>
							{:else if event.kind === 'leave'}
								<span class="text-muted-foreground"> left the household</span>
							{:else if event.kind === 'update'}
								<span class="text-muted-foreground"> updated their nickname</span>
							{/if}
						</div>
						<span class="text-xs text-muted-foreground whitespace-nowrap"
							>{formatDate(event.timestamp)}</span
						>
					</div>
				{/if}
			{/each}
		</div>
	{/if}
</div>

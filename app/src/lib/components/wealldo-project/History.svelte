<script lang="ts">
	import { getStoreCtx } from '#lib/context/wealldo-project/storeContext.js';
	import { getRecentHistory } from '$shared/store/wealldo-project/aggregators/getRecentHistory';
	import { normalizeTimeZone } from '$shared/utils/timezone';
	import { formatDate } from './chores';
	import { getPlayerDisplayName } from '$shared/store/wealldo-project/aggregators/getPlayerDisplayName';
	import { getOverdueStyleVars } from '#lib/utils/overdueSeverity.js';

	import * as Card from '#lib/components/ui/card/index.js';
	import { Badge } from '#lib/components/ui/badge/index.js';

	const storeCtx = getStoreCtx();
	const projectTimeZone = $derived(normalizeTimeZone(storeCtx.obfuscatedState().timezone));
	const historyEvents = $derived(getRecentHistory(storeCtx.obfuscatedState(), 100));
</script>

<div class="flex flex-col gap-4">
	{#if historyEvents.length === 0}
		<Card.Root>
			<Card.Content class="text-center text-muted-foreground">No recent activity.</Card.Content>
		</Card.Root>
	{:else}
		<div data-testid="history-list" class="flex flex-col gap-3">
			{#each historyEvents as event (event.id)}
				{#if event.kind === 'completion'}
					<Card.Root size="sm">
						<Card.Content>
							<div class="flex justify-between items-start gap-4">
								<div class="flex flex-col gap-1">
									<div>
										<strong>
											{getPlayerDisplayName(event.playerId, storeCtx.obfuscatedState())}
										</strong>
										<span class="text-muted-foreground"> completed </span>
										<strong>{event.choreName}</strong>
									</div>
									<div class="text-muted-foreground flex flex-wrap items-center gap-1">
										{#if event.assigneeId !== null && event.playerId !== event.assigneeId}
											<span>
												for <strong>
													{getPlayerDisplayName(event.assigneeId, storeCtx.obfuscatedState())}
												</strong> &bull;
											</span>
										{/if}
										<span>{formatDate(event.completedAt, projectTimeZone)}</span>
									</div>
								</div>
								<div class="flex items-center gap-1.5 shrink-0">
									{#if event.overdueDays !== null && event.overdueDays > 0}
										<Badge
											variant="outline"
											class="overdue-badge"
											style={getOverdueStyleVars(event.overdueDays)}
											data-testid={`history-late-${event.id}`}
										>
											{event.overdueDays}d late
										</Badge>
									{/if}
									<Badge variant="secondary">+{event.pointsAwarded} pts</Badge>
								</div>
							</div>
						</Card.Content>
					</Card.Root>
				{:else if event.kind === 'annoy'}
					<Card.Root size="sm">
						<Card.Content>
							<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
								<div>
									<strong class="text-destructive">
										🚨 {getPlayerDisplayName(event.actorPlayerId, storeCtx.obfuscatedState())}
									</strong>
									<span class="text-muted-foreground"> reminded </span>
									<strong>
										{getPlayerDisplayName(event.targetPlayerId, storeCtx.obfuscatedState())}
									</strong>
									<span class="text-muted-foreground"> to do their chore!</span>
								</div>
								<span class="text-muted-foreground whitespace-nowrap">
									{formatDate(event.timestamp, projectTimeZone)}
								</span>
							</div>
						</Card.Content>
					</Card.Root>
				{:else if event.kind === 'scores-reset'}
					<Card.Root size="sm">
						<Card.Content>
							<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
								<div>
									<strong class="text-destructive">
										{getPlayerDisplayName(event.resetBy, storeCtx.obfuscatedState())}
									</strong>
									<span class="text-muted-foreground"> reset the scores!</span>
								</div>
								<span class="text-muted-foreground whitespace-nowrap">
									{formatDate(event.timestamp, projectTimeZone)}
								</span>
							</div>
						</Card.Content>
					</Card.Root>
				{:else if event.kind === 'overdue-stats-reset'}
					<Card.Root size="sm">
						<Card.Content>
							<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
								<div>
									<strong class="text-destructive">
										{getPlayerDisplayName(event.resetBy, storeCtx.obfuscatedState())}
									</strong>
									<span class="text-muted-foreground"> reset the overdue stats!</span>
								</div>
								<span class="text-muted-foreground whitespace-nowrap">
									{formatDate(event.timestamp, projectTimeZone)}
								</span>
							</div>
						</Card.Content>
					</Card.Root>
				{:else if event.kind === 'redistribute-chores'}
					<Card.Root size="sm">
						<Card.Content>
							<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
								<div>
									<strong class="text-primary">
										{getPlayerDisplayName(event.playerId, storeCtx.obfuscatedState())}
									</strong>
									<span class="text-muted-foreground"> redistributed all chores!</span>
								</div>
								<span class="text-muted-foreground whitespace-nowrap">
									{formatDate(event.timestamp, projectTimeZone)}
								</span>
							</div>
						</Card.Content>
					</Card.Root>
				{:else if event.kind === 'stats-update'}
					<Card.Root size="sm">
						<Card.Content>
							<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
								<div>
									<strong class="text-primary">
										{getPlayerDisplayName(event.playerId, storeCtx.obfuscatedState())}
									</strong>
									<span class="text-muted-foreground"> manually updated player stats</span>
								</div>
								<span class="text-muted-foreground whitespace-nowrap">
									{formatDate(event.timestamp, projectTimeZone)}
								</span>
							</div>
						</Card.Content>
					</Card.Root>
				{:else if event.kind === 'timezone-update'}
					<Card.Root size="sm">
						<Card.Content>
							<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
								<div>
									<strong class="text-primary">
										{getPlayerDisplayName(event.playerId, storeCtx.obfuscatedState())}
									</strong>
									<span class="text-muted-foreground"> changed the household timezone to </span>
									<strong>{event.timezone}</strong>
								</div>
								<span class="text-muted-foreground whitespace-nowrap">
									{formatDate(event.timestamp, projectTimeZone)}
								</span>
							</div>
						</Card.Content>
					</Card.Root>
				{:else if event.kind === 'corkboard-update'}
					<Card.Root size="sm">
						<Card.Content>
							<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
								<div>
									<strong>
										{getPlayerDisplayName(event.playerId, storeCtx.obfuscatedState())}
									</strong>
									<span class="text-muted-foreground">
										{#if event.action === 'add-note' || event.action === 'update-note'}
											updated a note
										{:else if event.action === 'delete-note'}
											deleted a note
										{:else if event.action === 'add-link' || event.action === 'update-link'}
											updated a link
										{:else if event.action === 'delete-link'}
											deleted a link
										{/if}
									</span>
								</div>
								<span class="text-muted-foreground whitespace-nowrap">
									{formatDate(event.timestamp, projectTimeZone)}
								</span>
							</div>
						</Card.Content>
					</Card.Root>
				{:else if event.kind === 'join' || event.kind === 'leave' || event.kind === 'update'}
					<Card.Root size="sm">
						<Card.Content>
							<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
								<div>
									<strong>{event.nickname}</strong>
									<span class="text-muted-foreground">
										{#if event.kind === 'join'}
											joined the household
										{:else if event.kind === 'leave'}
											left the household
										{:else if event.kind === 'update'}
											updated their nickname
										{/if}
									</span>
								</div>
								<span class="text-muted-foreground whitespace-nowrap">
									{formatDate(event.timestamp, projectTimeZone)}
								</span>
							</div>
						</Card.Content>
					</Card.Root>
				{:else if event.kind === 'expense-update'}
					<Card.Root size="sm">
						<Card.Content>
							<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
								<div>
									<strong>
										{getPlayerDisplayName(event.playerId, storeCtx.obfuscatedState())}
									</strong>
									<span class="text-muted-foreground">
										{#if event.action === 'add-expense'}
											added an expense:
										{:else if event.action === 'edit-expense'}
											updated an expense:
										{:else if event.action === 'delete-expense'}
											deleted an expense:
										{/if}
									</span>
									<strong>{event.expenseName}</strong>
								</div>
								<span class="text-muted-foreground whitespace-nowrap">
									{formatDate(event.timestamp, projectTimeZone)}
								</span>
							</div>
						</Card.Content>
					</Card.Root>
				{:else if event.kind === 'shopping-list-update'}
					<Card.Root size="sm">
						<Card.Content>
							<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
								<div>
									<strong>
										{getPlayerDisplayName(event.playerId, storeCtx.obfuscatedState())}
									</strong>
									<span class="text-muted-foreground"> added a shopping item: </span>
									<strong>{event.itemName}</strong>
								</div>
								<span class="text-muted-foreground whitespace-nowrap">
									{formatDate(event.timestamp, projectTimeZone)}
								</span>
							</div>
						</Card.Content>
					</Card.Root>
				{:else if event.kind === 'settlement-update'}
					<Card.Root size="sm">
						<Card.Content>
							<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
								<div>
									<strong>
										{getPlayerDisplayName(event.playerId, storeCtx.obfuscatedState())}
									</strong>
									<span class="text-muted-foreground"> settled up all expenses!</span>
								</div>
								<span class="text-muted-foreground whitespace-nowrap">
									{formatDate(event.timestamp, projectTimeZone)}
								</span>
							</div>
						</Card.Content>
					</Card.Root>
				{/if}
			{/each}
		</div>
	{/if}
</div>

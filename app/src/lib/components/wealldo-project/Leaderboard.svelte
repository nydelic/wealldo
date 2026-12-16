<script lang="ts">
	import { getStoreCtx } from '#lib/context/wealldo-project/storeContext.js';
	import { getLeaderboard } from '$shared/store/wealldo-project/aggregators/getLeaderboard';
	import { getPlayerOverdueStats } from '$shared/store/wealldo-project/aggregators/getOverdueStats';

	import * as Card from '#lib/components/ui/card/index.js';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import * as Avatar from '#lib/components/ui/avatar/index.js';
	import * as DropdownMenu from '#lib/components/ui/dropdown-menu/index.js';
	import BellOff from '@lucide/svelte/icons/bell-off';
	import RefreshCw from '@lucide/svelte/icons/refresh-cw';
	import Settings2 from '@lucide/svelte/icons/settings-2';
	import MoreVertical from '@lucide/svelte/icons/ellipsis-vertical';
	import * as Tooltip from '#lib/components/ui/tooltip/index.js';
	import EditStatsDialog from './EditStatsDialog.svelte';
	import { getNotifiableUsers } from '#lib/components/notifications/getNotifiableUsers.remote.js';
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { emitChoreMove } from './chores';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as AlertDialog from '#lib/components/ui/alert-dialog/index.js';

	const storeCtx = getStoreCtx();
	const entries = $derived(getLeaderboard(storeCtx.obfuscatedState()));

	let now = $state(Date.now());
	const overdueStats = $derived(getPlayerOverdueStats(storeCtx.obfuscatedState(), now));

	let notifiableUsers: string[] = $state([]);
	let loading = $state(true);

	onMount(() => {
		const handleVisibilityChange = () => {
			if (document.visibilityState === 'visible') {
				now = Date.now();
			}
		};
		document.addEventListener('visibilitychange', handleVisibilityChange);

		void (async () => {
			try {
				if (page.params.instance_id) {
					notifiableUsers = await getNotifiableUsers({ storeId: page.params.instance_id });
				}
			} catch (e) {
				console.error('Failed to fetch notifiable users', e);
			}
			loading = false;
		})();

		return () => {
			document.removeEventListener('visibilitychange', handleVisibilityChange);
		};
	});

	function formatMeanOverdue(mean: number): string {
		if (mean === 0) return 'On time';
		if (mean < 0.1) return 'avg <0.1d late';
		const rounded = Math.round(mean * 10) / 10;
		const label = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
		return `avg ${label}d late`;
	}

	let confirmReset = $state(false);
	let confirmResetOverdue = $state(false);
	let confirmRedistribute = $state(false);
	let showEditStats = $state(false);

	function resetScores() {
		emitChoreMove(storeCtx, {
			id: 'reset-scores',
			data: {}
		});
		confirmReset = false;
	}

	function resetOverdueStats() {
		emitChoreMove(storeCtx, {
			id: 'reset-overdue-stats',
			data: {}
		});
		confirmResetOverdue = false;
	}

	function redistributeChores() {
		emitChoreMove(storeCtx, {
			id: 'redistribute-chores',
			data: {}
		});
		confirmRedistribute = false;
	}
</script>

<AlertDialog.Root open={confirmReset} onOpenChange={(o) => (confirmReset = o)}>
	<AlertDialog.Content>
		<AlertDialog.Header>
			<AlertDialog.Title>Reset all scores?</AlertDialog.Title>
			<AlertDialog.Description>
				Are you sure you want to permanently reset all points to 0 for everyone? This will also
				reset chore completion counts and overdue stats for the new cycle.
			</AlertDialog.Description>
		</AlertDialog.Header>
		<AlertDialog.Footer>
			<AlertDialog.Cancel onclick={() => (confirmReset = false)}>Cancel</AlertDialog.Cancel>
			<AlertDialog.Action
				class="bg-destructive hover:bg-destructive/90 text-destructive-foreground"
				onclick={resetScores}
			>
				Reset Scores
			</AlertDialog.Action>
		</AlertDialog.Footer>
	</AlertDialog.Content>
</AlertDialog.Root>

<AlertDialog.Root open={confirmResetOverdue} onOpenChange={(o) => (confirmResetOverdue = o)}>
	<AlertDialog.Content>
		<AlertDialog.Header>
			<AlertDialog.Title>Reset overdue stats?</AlertDialog.Title>
			<AlertDialog.Description>
				Are you sure you want to reset completed overdue stats to 0 for everyone? Points and chore
				completion counts will stay untouched.
			</AlertDialog.Description>
		</AlertDialog.Header>
		<AlertDialog.Footer>
			<AlertDialog.Cancel onclick={() => (confirmResetOverdue = false)}>Cancel</AlertDialog.Cancel>
			<AlertDialog.Action variant="destructive" onclick={resetOverdueStats}>
				Reset Overdue Stats
			</AlertDialog.Action>
		</AlertDialog.Footer>
	</AlertDialog.Content>
</AlertDialog.Root>

<AlertDialog.Root open={confirmRedistribute} onOpenChange={(o) => (confirmRedistribute = o)}>
	<AlertDialog.Content>
		<AlertDialog.Header>
			<AlertDialog.Title>Redistribute Chores?</AlertDialog.Title>
			<AlertDialog.Description>
				Are you sure you want to redistribute all chores? This will recalculate assignees for all
				scheduled chores (excluding fixed assignments) based on the current score and completion
				states.
			</AlertDialog.Description>
		</AlertDialog.Header>
		<AlertDialog.Footer>
			<AlertDialog.Cancel onclick={() => (confirmRedistribute = false)}>Cancel</AlertDialog.Cancel>
			<AlertDialog.Action
				class="bg-primary hover:bg-primary/90 text-primary-foreground"
				onclick={redistributeChores}
			>
				Redistribute
			</AlertDialog.Action>
		</AlertDialog.Footer>
	</AlertDialog.Content>
</AlertDialog.Root>

<div data-testid="leaderboard" class="flex flex-col gap-3">
	<div class="flex justify-end mb-2">
		<DropdownMenu.Root>
			<DropdownMenu.Trigger>
				{#snippet child({ props })}
					<Button variant="ghost" size="icon" {...props}>
						<MoreVertical class="w-4 h-4" />
						<span class="sr-only">Open menu</span>
					</Button>
				{/snippet}
			</DropdownMenu.Trigger>
			<DropdownMenu.Content align="end">
				<DropdownMenu.Item onclick={() => (showEditStats = true)}>
					<Settings2 class="w-4 h-4 mr-2" />
					Edit Stats
				</DropdownMenu.Item>
				<DropdownMenu.Item onclick={() => (confirmRedistribute = true)}>
					<RefreshCw class="w-4 h-4 mr-2" />
					Redistribute Chores
				</DropdownMenu.Item>
				<DropdownMenu.Separator />
				<DropdownMenu.Item
					onclick={() => (confirmResetOverdue = true)}
					class="text-destructive focus:text-destructive"
				>
					<RefreshCw class="w-4 h-4 mr-2" />
					Reset Overdue Stats
				</DropdownMenu.Item>
				<DropdownMenu.Item
					onclick={() => (confirmReset = true)}
					class="text-destructive focus:text-destructive"
				>
					<RefreshCw class="w-4 h-4 mr-2" />
					Reset Scores
				</DropdownMenu.Item>
			</DropdownMenu.Content>
		</DropdownMenu.Root>
	</div>
	{#each entries as entry, index (entry.playerId)}
		{@const stats = overdueStats[entry.playerId]}
		<Card.Root class={index === 0 ? 'border-primary' : ''}>
			<Card.Content class="flex items-center gap-3 sm:gap-4">
				<Avatar.Root>
					<Avatar.Fallback class={index === 0 ? 'bg-primary text-primary-foreground' : ''}>
						#{index + 1}
					</Avatar.Fallback>
				</Avatar.Root>
				<div class="flex-1 min-w-0">
					<div class="flex items-center gap-1.5">
						<p class="font-semibold truncate">{entry.player.displayName}</p>
						{#if !loading && !notifiableUsers.includes(entry.player.user)}
							<div class="shrink-0" title="Notifications disabled">
								<BellOff class="w-3 h-3 text-muted-foreground" />
							</div>
						{/if}
					</div>
					<p
						class="text-xs text-muted-foreground mt-0.5"
						data-testid={`overdue-summary-${entry.playerId}`}
					>
						{#if stats && stats.totalChores > 0}
							{stats.totalChores}
							{stats.totalChores === 1 ? 'chore' : 'chores'} &middot; {stats.lateCount} late
							{#if stats.openOverdueCount > 0}
								&middot;
								<span class="text-destructive font-medium whitespace-nowrap">
									{stats.openOverdueCount} overdue now
								</span>
							{/if}
						{:else}
							No scheduled chores yet
						{/if}
					</p>
				</div>
				<div
					class="flex flex-col-reverse items-end gap-1 min-[480px]:flex-row min-[480px]:items-center min-[480px]:gap-2 shrink-0"
				>
					{#if stats && stats.meanOverdueDays !== null}
						{@const mean = stats.meanOverdueDays}
						<Tooltip.Root>
							<Tooltip.Trigger class="cursor-help">
								<Badge
									variant={mean > 1.5 ? 'destructive' : 'outline'}
									class={mean === 0
										? 'border-emerald-500/40 text-emerald-600 dark:text-emerald-400 bg-emerald-500/10'
										: mean <= 1.5
											? 'border-amber-500/40 text-amber-600 dark:text-amber-400 bg-amber-500/10'
											: ''}
									data-testid={`overdue-stat-${entry.playerId}`}
								>
									{formatMeanOverdue(mean)}
								</Badge>
							</Tooltip.Trigger>
							<Tooltip.Content>
								Average overdue days across scheduled chores since last reset (1 day late is
								ignored; live overdue chores included).
							</Tooltip.Content>
						</Tooltip.Root>
					{/if}
					<Badge variant="secondary" data-testid={`points-${entry.playerId}`}>
						{entry.player.points} pts
					</Badge>
				</div>
			</Card.Content>
		</Card.Root>
	{/each}
	{#if entries.length > 0}
		<p class="text-xs text-muted-foreground text-center pt-1">
			Overdue average ignores 1 day late and includes currently overdue chores.
		</p>
	{/if}
</div>

<EditStatsDialog bind:open={showEditStats} />

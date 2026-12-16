<script lang="ts">
	import { getStoreCtx } from '#lib/context/wealldo-project/storeContext.js';
	import { getLeaderboard } from '$shared/store/wealldo-project/aggregators/getLeaderboard';

	import * as Card from '#lib/components/ui/card/index.js';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import * as Avatar from '#lib/components/ui/avatar/index.js';
	import * as DropdownMenu from '#lib/components/ui/dropdown-menu/index.js';
	import BellOff from '@lucide/svelte/icons/bell-off';
	import RefreshCw from '@lucide/svelte/icons/refresh-cw';
	import Settings2 from '@lucide/svelte/icons/settings-2';
	import MoreVertical from '@lucide/svelte/icons/ellipsis-vertical';
	import EditStatsDialog from './EditStatsDialog.svelte';
	import { getNotifiableUsers } from '#lib/components/notifications/getNotifiableUsers.remote.js';
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { emitChoreMove } from './chores';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as AlertDialog from '#lib/components/ui/alert-dialog/index.js';

	const storeCtx = getStoreCtx();
	const entries = $derived(getLeaderboard(storeCtx.obfuscatedState()));

	let notifiableUsers: string[] = $state([]);
	let loading = $state(true);

	onMount(async () => {
		try {
			if (page.params.instance_id) {
				notifiableUsers = await getNotifiableUsers({ storeId: page.params.instance_id });
			}
		} catch (e) {
			console.error('Failed to fetch notifiable users', e);
		}
		loading = false;
	});

	let confirmReset = $state(false);
	let confirmRedistribute = $state(false);
	let showEditStats = $state(false);

	function resetScores() {
		emitChoreMove(storeCtx, {
			id: 'reset-scores',
			data: {}
		});
		confirmReset = false;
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
				clear all chore history for fairness.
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
		<Card.Root class={index === 0 ? 'border-primary' : ''}>
			<Card.Content class="flex items-center gap-4">
				<Avatar.Root>
					<Avatar.Fallback class={index === 0 ? 'bg-primary text-primary-foreground' : ''}>
						#{index + 1}
					</Avatar.Fallback>
				</Avatar.Root>
				<div class="flex-1 flex items-center gap-2">
					<p class="font-semibold">{entry.player.displayName}</p>
					{#if !loading && !notifiableUsers.includes(entry.player.user)}
						<div title="Notifications disabled">
							<BellOff class="w-3 h-3 text-muted-foreground" />
						</div>
					{/if}
				</div>
				<Badge variant="secondary" data-testid={`points-${entry.playerId}`}>
					{entry.player.points} pts
				</Badge>
			</Card.Content>
		</Card.Root>
	{/each}
</div>

<EditStatsDialog bind:open={showEditStats} />

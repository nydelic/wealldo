<script lang="ts">
	import { getStoreCtx } from '#lib/context/wealldo-project/storeContext.js';
	import {
		getOverdueChores,
		getTodayChores,
		getUpcomingChores,
		startOfDay,
		endOfDay
	} from '$shared/store/wealldo-project/aggregators/getChoreSchedule';
	import { getPlayerDisplayName } from '$shared/store/wealldo-project/aggregators/getPlayerDisplayName';
	import {
		getEligiblePlayerIds,
		hasRestrictedAssigneePool
	} from '$shared/store/wealldo-project/aggregators/getEligiblePlayerIds';
	import getPlayerIdFromUser from '$shared/store/wealldo-project/aggregators/getPlayerIdFromUser';
	import { getNextDueDate } from '$shared/store/wealldo-project/aggregators/getNextDueDate';
	import { getOverdueDays } from '$shared/store/wealldo-project/aggregators/getOverdueStats';
	import { getOverdueStyleVars } from '#lib/utils/overdueSeverity.js';
	import {
		formatDateInputInTimeZone,
		normalizeTimeZone,
		parseDateInputInTimeZone
	} from '$shared/utils/timezone';
	import { emitChoreMove } from './chores';

	function formatBoardDate(epochMs: number, timeZone: string): string {
		return new Date(epochMs).toLocaleDateString(undefined, {
			timeZone: normalizeTimeZone(timeZone)
		});
	}
	import Bell from '@lucide/svelte/icons/bell';
	import Check from '@lucide/svelte/icons/check';
	import MoreHorizontal from '@lucide/svelte/icons/ellipsis';
	import User from '@lucide/svelte/icons/user';
	import { onMount } from 'svelte';

	import * as Card from '#lib/components/ui/card/index.js';
	import * as AlertDialog from '#lib/components/ui/alert-dialog/index.js';
	import * as Dialog from '#lib/components/ui/dialog/index.js';
	import * as DropdownMenu from '#lib/components/ui/dropdown-menu/index.js';
	import * as Select from '#lib/components/ui/select/index.js';
	import AssigneePoolBadge from './AssigneePoolBadge.svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import type {
		ChoreDefinition,
		ScheduledChore
	} from '$shared/store/wealldo-project/types/chore-definition';
	import { Label } from '#lib/components/ui/label/index.js';

	const storeCtx = getStoreCtx();
	const projectTimeZone = $derived(normalizeTimeZone(storeCtx.obfuscatedState().timezone));

	// Re-evaluated whenever the biased state changes; `now` refreshes when returning to the tab.
	let now = $state(Date.now());
	let showOnlyMine = $state(false);

	onMount(() => {
		const stored = localStorage.getItem('wealldo:showOnlyMine');
		if (stored !== null) {
			showOnlyMine = stored === 'true';
		}

		const handleVisibilityChange = () => {
			if (document.visibilityState === 'visible') {
				now = Date.now();
			}
		};
		document.addEventListener('visibilitychange', handleVisibilityChange);
		return () => {
			document.removeEventListener('visibilitychange', handleVisibilityChange);
		};
	});

	function toggleShowOnlyMine() {
		showOnlyMine = !showOnlyMine;
		localStorage.setItem('wealldo:showOnlyMine', String(showOnlyMine));
	}

	let userPlayerId = $derived(
		getPlayerIdFromUser(storeCtx.meta().userId, storeCtx.obfuscatedState())
	);

	function isMyChore(chore: ChoreDefinition) {
		if (!showOnlyMine) return true;
		if (chore.kind === 'scheduled' && chore.assignee === userPlayerId) return true;
		return false;
	}

	const overdue = $derived(
		getOverdueChores(storeCtx.obfuscatedState(), now).filter((s) => isMyChore(s.chore))
	);
	const maxOverdueDays = $derived(
		overdue.reduce(
			(max, scheduled) =>
				scheduled.dueAt !== null
					? Math.max(max, getOverdueDays(scheduled.dueAt, now, projectTimeZone))
					: max,
			0
		)
	);
	const today = $derived(
		getTodayChores(storeCtx.obfuscatedState(), now).filter((s) => isMyChore(s.chore))
	);
	const upcoming = $derived(
		getUpcomingChores(storeCtx.obfuscatedState(), now).filter((s) => isMyChore(s.chore))
	);
	const continuous = $derived(
		Object.values(storeCtx.obfuscatedState().choreDefinitions).filter(
			(c) => c.kind === 'continuous'
		)
	);

	function getChoreStatus(
		isScheduled: boolean,
		dueAt: number | null
	): 'overdue' | 'today' | 'upcoming' | 'continuous' {
		if (!isScheduled || dueAt === null) return 'continuous';
		if (dueAt < startOfDay(now, projectTimeZone)) return 'overdue';
		if (dueAt <= endOfDay(now, projectTimeZone)) return 'today';
		return 'upcoming';
	}

	const players = $derived(
		Object.entries(storeCtx.obfuscatedState().player).map(([id, p]) => ({ id, ...p }))
	);

	let recentlyCompletedIds: string[] = $state([]);

	function complete(choreId: string, attribution?: 'assignee' | 'self') {
		emitChoreMove(storeCtx, {
			id: 'complete-chore',
			data: { choreId, ...(attribution ? { attribution } : {}) }
		});
		const chore = storeCtx.obfuscatedState().choreDefinitions[choreId];
		if (chore?.kind === 'continuous') {
			recentlyCompletedIds.push(choreId);
			setTimeout(() => {
				const idx = recentlyCompletedIds.indexOf(choreId);
				if (idx > -1) {
					recentlyCompletedIds.splice(idx, 1);
				}
			}, 2000);
		}
	}

	let confirmCompleteChoreId: string | null = $state(null);
	let confirmCompleteAssigneeName: string = $state('');
	let completeAttribution = $state<'assignee' | 'self'>('assignee');
	let confirmCompleteChore = $derived(
		confirmCompleteChoreId
			? storeCtx.obfuscatedState().choreDefinitions[confirmCompleteChoreId]
			: null
	);
	let isCompletingOthersScheduledChore = $derived(
		Boolean(
			confirmCompleteChore &&
			confirmCompleteChore.kind === 'scheduled' &&
			confirmCompleteChore.assignee &&
			userPlayerId !== confirmCompleteChore.assignee
		)
	);
	let confirmCompleteOverdueDays = $derived.by(() => {
		if (!confirmCompleteChore || confirmCompleteChore.kind !== 'scheduled') return 0;
		const dueAt = getNextDueDate(confirmCompleteChore);
		return dueAt !== null ? getOverdueDays(dueAt, now, projectTimeZone) : 0;
	});

	function handleCompleteClick(chore: ChoreDefinition) {
		confirmCompleteChoreId = chore.id;
		completeAttribution = 'assignee';
		if (chore.kind === 'scheduled' && chore.assignee && userPlayerId !== chore.assignee) {
			confirmCompleteAssigneeName = getPlayerDisplayName(
				chore.assignee,
				storeCtx.obfuscatedState()
			);
		}
	}

	let confirmRemindChoreId: string | null = $state(null);
	let confirmRemindAssigneeName: string = $state('');
	let confirmRemindChore = $derived(
		confirmRemindChoreId ? storeCtx.obfuscatedState().choreDefinitions[confirmRemindChoreId] : null
	);

	function handleRemindClick(chore: ScheduledChore) {
		confirmRemindChoreId = chore.id;
		if (chore.assignee) {
			confirmRemindAssigneeName = getPlayerDisplayName(chore.assignee, storeCtx.obfuscatedState());
		}
	}

	let reassignChoreId: string | null = $state(null);
	let reassignAssigneeId: string = $state('');

	const reassignChore = $derived(
		reassignChoreId ? storeCtx.obfuscatedState().choreDefinitions[reassignChoreId] : null
	);
	const isReassignRestricted = $derived(
		reassignChore ? hasRestrictedAssigneePool(storeCtx.obfuscatedState(), reassignChore) : false
	);
	const reassignEligibleIds = $derived(
		reassignChore?.kind === 'scheduled' && isReassignRestricted
			? new Set(getEligiblePlayerIds(storeCtx.obfuscatedState(), reassignChore.assigneePool))
			: null
	);
	const reassignPoolPlayers = $derived(
		reassignEligibleIds ? players.filter((p) => reassignEligibleIds.has(p.id)) : players
	);
	const reassignOtherPlayers = $derived(
		reassignEligibleIds ? players.filter((p) => !reassignEligibleIds.has(p.id)) : []
	);
	const isReassigningOutsidePool = $derived(
		Boolean(
			reassignEligibleIds && reassignAssigneeId && !reassignEligibleIds.has(reassignAssigneeId)
		)
	);

	let rescheduleChoreId: string | null = $state(null);
	let rescheduleDate: string = $state('');

	let statsChoreId: string | null = $state(null);

	function handleReassign(choreId: string) {
		if (reassignAssigneeId) {
			emitChoreMove(storeCtx, {
				id: 'reassign-chore',
				data: { choreId, assigneeId: reassignAssigneeId }
			});
			reassignChoreId = null;
			reassignAssigneeId = '';
		}
	}

	function handleReschedule(choreId: string) {
		if (rescheduleDate) {
			const nextDueDate = parseDateInputInTimeZone(rescheduleDate, projectTimeZone);
			if (nextDueDate !== null) {
				emitChoreMove(storeCtx, {
					id: 'reschedule-chore',
					data: { choreId, nextDueDate }
				});
			}
			rescheduleChoreId = null;
			rescheduleDate = '';
		}
	}
</script>

<Dialog.Root open={!!reassignChoreId} onOpenChange={(o) => !o && (reassignChoreId = null)}>
	<Dialog.Content>
		<Dialog.Header>
			<Dialog.Title>Reassign Chore</Dialog.Title>
			<Dialog.Description>
				{isReassignRestricted
					? "Rotation stays within this chore's pool, or pick anyone else for a one-off reassignment."
					: 'Select a new assignee for this chore.'}
			</Dialog.Description>
		</Dialog.Header>
		<div class="grid gap-4 py-4">
			<Label>Assignee</Label>
			<Select.Root type="single" bind:value={reassignAssigneeId}>
				<Select.Trigger>
					<span>
						{reassignAssigneeId
							? players.find((p) => p.id === reassignAssigneeId)?.displayName || 'Select a user'
							: 'Select a user'}
					</span>
				</Select.Trigger>
				<Select.Content>
					{#if isReassignRestricted}
						<Select.Group>
							<Select.GroupHeading>In rotation</Select.GroupHeading>
							{#each reassignPoolPlayers as p (p.id)}
								<Select.Item value={p.id}>{p.displayName}</Select.Item>
							{/each}
						</Select.Group>
						{#if reassignOtherPlayers.length > 0}
							<Select.Separator />
							<Select.Group>
								<Select.GroupHeading>Other members</Select.GroupHeading>
								{#each reassignOtherPlayers as p (p.id)}
									<Select.Item value={p.id}>{p.displayName}</Select.Item>
								{/each}
							</Select.Group>
						{/if}
					{:else}
						{#each players as p (p.id)}
							<Select.Item value={p.id}>{p.displayName}</Select.Item>
						{/each}
					{/if}
				</Select.Content>
			</Select.Root>
			{#if isReassigningOutsidePool}
				<p class="text-xs text-muted-foreground" data-testid="reassign-outside-pool-note">
					One-off assignment — automatic rotation will return to this chore's pool after completion.
				</p>
			{/if}
		</div>
		<Dialog.Footer>
			<Button variant="outline" onclick={() => (reassignChoreId = null)}>Cancel</Button>
			<Button
				disabled={!reassignAssigneeId}
				onclick={() => reassignChoreId && handleReassign(reassignChoreId)}
			>
				Save
			</Button>
		</Dialog.Footer>
	</Dialog.Content>
</Dialog.Root>

<Dialog.Root open={!!rescheduleChoreId} onOpenChange={(o) => !o && (rescheduleChoreId = null)}>
	<Dialog.Content>
		<Dialog.Header>
			<Dialog.Title>Reschedule Chore</Dialog.Title>
			<Dialog.Description>Set a new due date for this chore.</Dialog.Description>
		</Dialog.Header>
		<div class="flex flex-col gap-4 py-4">
			<Label for="reschedule-date">Next Due Date</Label>
			<div
				class="relative w-full overflow-hidden rounded-md border border-input bg-input/20 dark:bg-input/30 focus-within:ring-2 focus-within:ring-ring/30 focus-within:border-ring"
			>
				<input
					id="reschedule-date"
					type="date"
					bind:value={rescheduleDate}
					class="block h-9 w-full min-w-0 appearance-none border-0 bg-transparent px-3 py-1 text-base outline-none"
				/>
			</div>
		</div>
		<Dialog.Footer>
			<Button variant="outline" onclick={() => (rescheduleChoreId = null)}>Cancel</Button>
			<Button onclick={() => rescheduleChoreId && handleReschedule(rescheduleChoreId)}>Save</Button>
		</Dialog.Footer>
	</Dialog.Content>
</Dialog.Root>

<Dialog.Root open={!!statsChoreId} onOpenChange={(o) => !o && (statsChoreId = null)}>
	<Dialog.Content>
		<Dialog.Header>
			<Dialog.Title>Completion Stats</Dialog.Title>
			<Dialog.Description>See who has completed this chore the most.</Dialog.Description>
		</Dialog.Header>
		<div class="flex flex-col gap-3 py-4 max-h-[60vh] overflow-y-auto">
			{#if statsChoreId && storeCtx.obfuscatedState().choreDefinitions[statsChoreId]}
				{@const chore = storeCtx.obfuscatedState().choreDefinitions[statsChoreId]}
				{@const completions = chore.completionsByAssignee}
				{#if chore.kind === 'scheduled' && hasRestrictedAssigneePool(storeCtx.obfuscatedState(), chore)}
					{@const eligibleIds = getEligiblePlayerIds(
						storeCtx.obfuscatedState(),
						chore.assigneePool
					)}
					<div class="rounded-md bg-muted/20 p-3 space-y-1.5" data-testid="stats-rotation-pool">
						<p class="text-xs font-medium text-muted-foreground">Rotation pool</p>
						<div class="flex flex-wrap gap-1.5">
							{#each eligibleIds as id (id)}
								<Badge variant="outline">
									{getPlayerDisplayName(id, storeCtx.obfuscatedState())}
								</Badge>
							{/each}
						</div>
					</div>
				{/if}
				{#if Object.keys(completions).length === 0}
					<div class="text-center text-muted-foreground p-4 bg-muted/20 rounded-md">
						No one has completed this chore yet.
					</div>
				{:else}
					{#each Object.entries(completions).sort((a, b) => b[1] - a[1]) as [playerId, count] (playerId)}
						<div class="flex items-center justify-between p-3 rounded-md bg-muted/30">
							<span class="font-medium">
								{getPlayerDisplayName(playerId, storeCtx.obfuscatedState())}
							</span>
							<Badge variant="secondary">{count} {count === 1 ? 'time' : 'times'}</Badge>
						</div>
					{/each}
				{/if}
			{/if}
		</div>
		<Dialog.Footer>
			<Button variant="outline" onclick={() => (statsChoreId = null)}>Close</Button>
		</Dialog.Footer>
	</Dialog.Content>
</Dialog.Root>

<AlertDialog.Root
	open={!!confirmRemindChoreId}
	onOpenChange={(open) => {
		if (!open) confirmRemindChoreId = null;
	}}
>
	<AlertDialog.Content>
		<AlertDialog.Header>
			<AlertDialog.Title>Send Reminder</AlertDialog.Title>
			<AlertDialog.Description class="space-y-4">
				<p>
					Are you sure you want to remind <strong>{confirmRemindAssigneeName}</strong> to do this chore?
				</p>
				<p>
					Note: They will only receive a push notification if they have notifications enabled for
					this app.
				</p>
			</AlertDialog.Description>
		</AlertDialog.Header>
		<AlertDialog.Footer>
			<AlertDialog.Cancel
				onclick={() => {
					confirmRemindChoreId = null;
				}}
			>
				Cancel
			</AlertDialog.Cancel>
			<AlertDialog.Action
				variant="default"
				onclick={() => {
					if (
						confirmRemindChoreId &&
						confirmRemindChore?.kind === 'scheduled' &&
						confirmRemindChore?.assignee
					) {
						emitChoreMove(storeCtx, {
							id: 'annoy-player',
							data: {
								targetPlayerId: confirmRemindChore.assignee,
								choreId: confirmRemindChoreId
							}
						});
						confirmRemindChoreId = null;
					}
				}}
			>
				Yes, remind them
			</AlertDialog.Action>
		</AlertDialog.Footer>
	</AlertDialog.Content>
</AlertDialog.Root>

<AlertDialog.Root
	open={!!confirmCompleteChoreId}
	onOpenChange={(open) => {
		if (!open) confirmCompleteChoreId = null;
	}}
>
	<AlertDialog.Content>
		<AlertDialog.Header>
			<AlertDialog.Title>Confirm Completion</AlertDialog.Title>
			<AlertDialog.Description class="space-y-4">
				{#if confirmCompleteChore && isCompletingOthersScheduledChore}
					<div class="space-y-3">
						<p class="text-foreground/90">
							This chore is assigned to <strong>{confirmCompleteAssigneeName}</strong>.
							<strong>You</strong> will always receive the
							<strong>+{confirmCompleteChore.points} pts</strong> for completing it.
						</p>
						<div role="radiogroup" aria-label="Completion attribution" class="space-y-2 text-left">
							<button
								type="button"
								role="radio"
								aria-checked={completeAttribution === 'assignee'}
								data-testid="complete-attribution-assignee"
								onclick={() => (completeAttribution = 'assignee')}
								class={[
									'w-full flex items-start gap-3 rounded-lg border p-3 text-left transition-colors',
									completeAttribution === 'assignee'
										? 'border-primary bg-primary/5 ring-1 ring-primary'
										: 'border-border hover:bg-muted/50'
								].join(' ')}
							>
								<span
									class={[
										'mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border',
										completeAttribution === 'assignee'
											? 'border-primary bg-primary'
											: 'border-muted-foreground/50'
									].join(' ')}
								>
									{#if completeAttribution === 'assignee'}
										<span class="size-1.5 rounded-full bg-primary-foreground"></span>
									{/if}
								</span>
								<div class="min-w-0">
									<div class="text-sm font-medium text-foreground">
										Complete for {confirmCompleteAssigneeName}
									</div>
									<p class="text-xs text-muted-foreground mt-0.5">
										{#if confirmCompleteOverdueDays > 0}
											It was their turn and you covered for them. The {confirmCompleteOverdueDays}d
											overdue counts toward {confirmCompleteAssigneeName}.
										{:else}
											It was their turn and you covered for them. Counts toward {confirmCompleteAssigneeName}'s
											timeliness stats.
										{/if}
									</p>
								</div>
							</button>

							<button
								type="button"
								role="radio"
								aria-checked={completeAttribution === 'self'}
								data-testid="complete-attribution-self"
								onclick={() => (completeAttribution = 'self')}
								class={[
									'w-full flex items-start gap-3 rounded-lg border p-3 text-left transition-colors',
									completeAttribution === 'self'
										? 'border-primary bg-primary/5 ring-1 ring-primary'
										: 'border-border hover:bg-muted/50'
								].join(' ')}
							>
								<span
									class={[
										'mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border',
										completeAttribution === 'self'
											? 'border-primary bg-primary'
											: 'border-muted-foreground/50'
									].join(' ')}
								>
									{#if completeAttribution === 'self'}
										<span class="size-1.5 rounded-full bg-primary-foreground"></span>
									{/if}
								</span>
								<div class="min-w-0">
									<div class="text-sm font-medium text-foreground">It was actually my chore</div>
									<p class="text-xs text-muted-foreground mt-0.5">
										{#if confirmCompleteOverdueDays > 0}
											It was wrongly assigned. Reassign to you — the {confirmCompleteOverdueDays}d
											overdue counts toward you instead.
										{:else}
											It was wrongly assigned. Reassign to you — counts toward your timeliness stats
											instead.
										{/if}
									</p>
								</div>
							</button>
						</div>
					</div>
				{/if}

				{#if confirmCompleteChore}
					<div class="text-left space-y-3">
						{#if confirmCompleteChore.description}
							<p class="whitespace-pre-wrap">
								{confirmCompleteChore.description}
							</p>
						{/if}
						<h3 class="text-sm font-medium text-foreground">Did you do everything?</h3>
						{#if confirmCompleteChore.checklist && confirmCompleteChore.checklist.length > 0}
							<ul class="space-y-2">
								{#each confirmCompleteChore.checklist as item, idx (idx)}
									<li class="flex items-start gap-2">
										<Check class="w-4 h-4 mt-0.5 shrink-0" />
										<span class="text-foreground">{item}</span>
									</li>
								{/each}
							</ul>
						{:else}
							<p class="italic">No checklist items.</p>
						{/if}
					</div>
				{/if}
			</AlertDialog.Description>
		</AlertDialog.Header>
		<AlertDialog.Footer>
			<AlertDialog.Cancel
				onclick={() => {
					confirmCompleteChoreId = null;
				}}
			>
				Cancel
			</AlertDialog.Cancel>
			<AlertDialog.Action
				variant="default"
				onclick={() => {
					if (confirmCompleteChoreId) {
						complete(
							confirmCompleteChoreId,
							isCompletingOthersScheduledChore ? completeAttribution : undefined
						);
						confirmCompleteChoreId = null;
					}
				}}
			>
				Yes, I did it
			</AlertDialog.Action>
		</AlertDialog.Footer>
	</AlertDialog.Content>
</AlertDialog.Root>

{#snippet choreCard(
	chore: ChoreDefinition,
	isScheduled: boolean = false,
	dueAt: number | null = null
)}
	{@const status = getChoreStatus(isScheduled, dueAt)}
	{@const daysOverdue =
		status === 'overdue' && dueAt !== null ? getOverdueDays(dueAt, now, projectTimeZone) : 0}
	<Card.Root
		class={[
			status === 'overdue'
				? 'overdue-card'
				: status === 'today'
					? 'border-amber-500/30 bg-amber-500/[0.03] dark:border-amber-500/20 dark:bg-amber-500/[0.05]'
					: '',
			recentlyCompletedIds.includes(chore.id)
				? 'border-green-500/50 bg-green-500/10 transition-colors duration-300'
				: 'transition-colors duration-1000'
		].join(' ')}
		style={status === 'overdue' ? getOverdueStyleVars(daysOverdue) : undefined}
		data-testid={`chore-card-${chore.id}`}
	>
		<Card.Content class="flex flex-row items-center gap-4">
			<Button
				variant="outline"
				class="w-10 h-10 rounded-full group shrink-0"
				aria-label="Complete {chore.name}"
				onclick={() => handleCompleteClick(chore)}
				data-testid={`complete-${chore.id}`}
			>
				<Check class="w-6 h-6 opacity-20 group-hover:opacity-100 transition-opacity" />
			</Button>

			<div class="grow space-y-1.5 min-w-0">
				<h3 class="font-semibold leading-none truncate">{chore.name}</h3>
				<div class="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
					{#if isScheduled && dueAt}
						<span>due {formatBoardDate(dueAt, projectTimeZone)}</span>
					{/if}
					{#if status === 'today'}
						<Badge
							variant="outline"
							class="border-amber-500/40 text-amber-600 dark:text-amber-400 bg-amber-500/10 font-medium"
						>
							Due today
						</Badge>
					{:else if status === 'overdue' && dueAt !== null}
						<Badge
							variant="outline"
							class="overdue-badge"
							style={getOverdueStyleVars(daysOverdue)}
							data-testid={`overdue-badge-${chore.id}`}
						>
							{daysOverdue}d overdue
						</Badge>
					{/if}
					{#if chore.kind === 'scheduled' && chore.assignee}
						<Badge variant="outline">
							{getPlayerDisplayName(chore.assignee, storeCtx.obfuscatedState())}
						</Badge>
					{/if}
					<AssigneePoolBadge {chore} testId={`chore-pool-badge-${chore.id}`} />
					<Badge variant="secondary">
						{chore.points} pts
					</Badge>
				</div>
			</div>
			<div class="flex items-center gap-2 shrink-0">
				{#if isScheduled && chore.kind === 'scheduled' && chore.assignee && chore.assignee !== userPlayerId}
					<Button
						variant="ghost"
						size="icon"
						onclick={() => handleRemindClick(chore as ScheduledChore)}
						aria-label={`Remind ${getPlayerDisplayName(
							chore.assignee,
							storeCtx.obfuscatedState()
						)}`}
					>
						<Bell class="h-4 w-4" />
					</Button>
				{/if}

				<DropdownMenu.Root>
					<DropdownMenu.Trigger>
						{#snippet child({ props })}
							<Button {...props} variant="ghost" size="icon" data-testid={`chore-menu-${chore.id}`}>
								<MoreHorizontal class="h-4 w-4" />
							</Button>
						{/snippet}
					</DropdownMenu.Trigger>
					<DropdownMenu.Content align="end">
						{#if isScheduled}
							<DropdownMenu.Item
								data-testid={`reassign-chore-${chore.id}`}
								onclick={() => {
									reassignChoreId = chore.id;
									reassignAssigneeId = '';
								}}
							>
								Reassign
							</DropdownMenu.Item>
							<DropdownMenu.Item
								data-testid={`reschedule-chore-${chore.id}`}
								onclick={() => {
									rescheduleChoreId = chore.id;
									rescheduleDate = formatDateInputInTimeZone(dueAt ?? now, projectTimeZone);
								}}
							>
								Reschedule
							</DropdownMenu.Item>
						{/if}
						<DropdownMenu.Item
							data-testid={`stats-chore-${chore.id}`}
							onclick={() => (statsChoreId = chore.id)}
						>
							View Stats
						</DropdownMenu.Item>
					</DropdownMenu.Content>
				</DropdownMenu.Root>
			</div>
		</Card.Content>
	</Card.Root>
{/snippet}

<div class="space-y-8">
	<div class="flex justify-end mb-4">
		<Button
			variant={showOnlyMine ? 'default' : 'outline'}
			size="sm"
			class="gap-2"
			onclick={toggleShowOnlyMine}
			aria-label="Toggle my chores only"
		>
			<User class="w-4 h-4" />
			{showOnlyMine ? 'My Chores' : 'All Chores'}
		</Button>
	</div>

	{#if overdue.length > 0}
		<section class="space-y-4">
			<h2 class="text-xl font-bold flex items-center gap-2">
				Overdue
				<Badge
					variant="outline"
					class="overdue-badge font-semibold"
					style={getOverdueStyleVars(maxOverdueDays)}
				>
					{overdue.length}
				</Badge>
			</h2>

			<div class="space-y-3" data-testid="overdue-list">
				{#each overdue as scheduled (scheduled.chore.id)}
					{@render choreCard(scheduled.chore, true, scheduled.dueAt)}
				{/each}
			</div>
		</section>
	{/if}

	{#if today.length > 0}
		<section class="space-y-4">
			<div class="flex items-center justify-between">
				<h2 class="text-xl font-bold flex items-center gap-2">
					Due today
					<Badge
						variant="outline"
						class="border-amber-500/40 text-amber-600 dark:text-amber-400 bg-amber-500/10 font-semibold"
					>
						{today.length}
					</Badge>
				</h2>
			</div>

			<div class="space-y-3" data-testid="today-list">
				{#each today as scheduled (scheduled.chore.id)}
					{@render choreCard(scheduled.chore, true, scheduled.dueAt)}
				{/each}
			</div>
		</section>
	{/if}

	<section class="space-y-4">
		<div class="flex items-center justify-between">
			<h2 class="text-xl font-bold flex items-center gap-2">
				Upcoming
				{#if upcoming.length > 0}
					<Badge variant="secondary">{upcoming.length}</Badge>
				{/if}
			</h2>
		</div>

		{#if upcoming.length === 0}
			<Card.Root class="bg-muted/30 border-dashed">
				<Card.Content class="p-6 text-center text-muted-foreground">
					No upcoming chores.
				</Card.Content>
			</Card.Root>
		{:else}
			<div class="space-y-3" data-testid="upcoming-list">
				{#each upcoming as scheduled (scheduled.chore.id)}
					{@render choreCard(scheduled.chore, true, scheduled.dueAt)}
				{/each}
			</div>
		{/if}
	</section>

	<section class="space-y-4">
		<h2 class="text-xl font-bold flex items-center gap-2">
			Continuous
			{#if continuous.length > 0}
				<Badge variant="secondary">{continuous.length}</Badge>
			{/if}
		</h2>

		{#if continuous.length === 0}
			<Card.Root class="bg-muted/30 border-dashed">
				<Card.Content class="p-6 text-center text-muted-foreground">
					No continuous chores.
				</Card.Content>
			</Card.Root>
		{:else}
			<div class="space-y-3" data-testid="continuous-list">
				{#each continuous as chore (chore.id)}
					{@render choreCard(chore, false, null)}
				{/each}
			</div>
		{/if}
	</section>
</div>

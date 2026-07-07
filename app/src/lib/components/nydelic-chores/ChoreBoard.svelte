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
	import { emitChoreMove } from './chores';
	import { Bell, Check } from '@lucide/svelte';

	import * as Card from '$lib/components/ui/card';
	import * as AlertDialog from '$lib/components/ui/alert-dialog';
	import { Button } from '$lib/components/ui/button';
	import { Badge } from '$lib/components/ui/badge';
	import type { ChoreDefinition } from '$shared/store/nydelic-chores/types/chore-definition';

	const storeCtx = getStoreCtx();

	// Re-evaluated whenever the biased state changes; `now` is captured per render.
	const now = Date.now();
	const overdue = $derived(getOverdueChores(storeCtx.obfuscatedState(), now));
	const upcoming = $derived(getUpcomingChores(storeCtx.obfuscatedState(), now));

	function complete(choreId: string) {
		emitChoreMove(storeCtx, { id: 'complete-chore', data: { choreId } });
	}

	let userPlayerId = $derived(
		getPlayerIdFromUser(storeCtx.meta().userId, storeCtx.obfuscatedState())
	);

	let confirmCompleteChoreId: string | null = $state(null);
	let confirmCompleteAssigneeName: string = $state('');
	let confirmCompleteChore = $derived(
		confirmCompleteChoreId
			? storeCtx.obfuscatedState().choreDefinitions[confirmCompleteChoreId]
			: null
	);

	function handleCompleteClick(chore: ChoreDefinition) {
		confirmCompleteChoreId = chore.id;
		if (chore.assignee && userPlayerId !== chore.assignee) {
			confirmCompleteAssigneeName = getPlayerDisplayName(
				chore.assignee,
				storeCtx.obfuscatedState()
			);
		}
	}

	let confirmRemindChoreId: string | null = $state(null);
	let confirmRemindAssigneeName: string = $state('');
	let confirmRemindChore = $derived(
		confirmRemindChoreId
			? storeCtx.obfuscatedState().choreDefinitions[confirmRemindChoreId]
			: null
	);

	function handleRemindClick(chore: ChoreDefinition) {
		confirmRemindChoreId = chore.id;
		if (chore.assignee) {
			confirmRemindAssigneeName = getPlayerDisplayName(
				chore.assignee,
				storeCtx.obfuscatedState()
			);
		}
	}
</script>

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
					Are you sure you want to remind <strong class="text-foreground">{confirmRemindAssigneeName}</strong> to do this chore?
				</p>
				<p class="text-sm text-muted-foreground">
					Note: They will only receive a push notification if they have notifications enabled for this app.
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
					if (confirmRemindChoreId && confirmRemindChore?.assignee) {
						emitChoreMove(storeCtx, {
							id: 'annoy-player',
							data: {
								targetPlayerId: confirmRemindChore.assignee as string,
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
				{#if confirmCompleteChore && confirmCompleteChore.assignee && userPlayerId !== confirmCompleteChore.assignee}
					<p>
						This chore is assigned to <strong class="text-foreground"
							>{confirmCompleteAssigneeName}</strong
						>. Are you sure <strong>you</strong> completed it?
						<br /><br />
						By confirming, you will receive the points for completing this chore instead of them.
					</p>
				{/if}

				{#if confirmCompleteChore}
					<div class="text-left space-y-3">
						{#if confirmCompleteChore.description}
							<p class="text-sm text-muted-foreground whitespace-pre-wrap">
								{confirmCompleteChore.description}
							</p>
						{/if}
						<h3 class="text-sm font-medium text-foreground">Did you do everything?</h3>
						{#if confirmCompleteChore.checklist && confirmCompleteChore.checklist.length > 0}
							<ul class="space-y-2">
								{#each confirmCompleteChore.checklist as item, idx (idx)}
									<li class="flex items-start gap-2 text-sm">
										<Check class="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
										<span class="text-foreground">{item}</span>
									</li>
								{/each}
							</ul>
						{:else}
							<p class="text-sm text-muted-foreground italic">No checklist items.</p>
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
						complete(confirmCompleteChoreId);
						confirmCompleteChoreId = null;
					}
				}}
			>
				Yes, I did it
			</AlertDialog.Action>
		</AlertDialog.Footer>
	</AlertDialog.Content>
</AlertDialog.Root>

<div class="space-y-8">
	<section class="space-y-4">
		<h2 class="text-xl font-bold flex items-center gap-2">
			Overdue
			{#if overdue.length > 0}
				<Badge variant="destructive" class="rounded-full px-2">{overdue.length}</Badge>
			{/if}
		</h2>

		{#if overdue.length === 0}
			<Card.Root class="bg-muted/30 border-dashed">
				<Card.Content class="p-6 text-center text-muted-foreground">
					Nothing overdue. Nice work!
				</Card.Content>
			</Card.Root>
		{:else}
			<div class="space-y-3" data-testid="overdue-list">
				{#each overdue as scheduled (scheduled.chore.id)}
					<Card.Root class="border-destructive/50 bg-destructive/5">
						<Card.Content class="flex flex-row items-center gap-4">
							<button
								class="flex-shrink-0 w-12 h-12 rounded-full border-2 border-primary hover:bg-primary/10 flex items-center justify-center text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 group"
								aria-label="Complete {scheduled.chore.name}"
								onclick={() => handleCompleteClick(scheduled.chore)}
								data-testid={`complete-${scheduled.chore.id}`}
							>
								<Check class="w-8 h-8 opacity-20 group-hover:opacity-100 transition-opacity" />
							</button>

							<div class="flex-grow space-y-1.5 min-w-0">
								<h3 class="font-semibold leading-none truncate">{scheduled.chore.name}</h3>
								<div class="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
									<span>due {formatDate(scheduled.dueAt as number)}</span>
									<span class="px-1.5 py-0.5 rounded-md bg-background border"
										>{getPlayerDisplayName(
											scheduled.chore.assignee,
											storeCtx.obfuscatedState()
										)}</span
									>
									<Badge
										variant="outline"
										class="font-normal text-destructive border-destructive/20"
										>{scheduled.chore.points} pts</Badge
									>
								</div>
							</div>
							{#if scheduled.chore.assignee && scheduled.chore.assignee !== userPlayerId}
								<div class="flex items-center gap-2 flex-shrink-0">
									<Button
										variant="ghost"
										size="icon"
										class="h-8 w-8 text-muted-foreground hover:text-foreground"
										onclick={() => handleRemindClick(scheduled.chore)}
										aria-label={`Remind ${getPlayerDisplayName(
											scheduled.chore.assignee,
											storeCtx.obfuscatedState()
										)}`}
									>
										<Bell class="h-4 w-4" />
									</Button>
								</div>
							{/if}
						</Card.Content>
					</Card.Root>
				{/each}
			</div>
		{/if}
	</section>

	<section class="space-y-4">
		<h2 class="text-xl font-bold flex items-center gap-2">
			Upcoming
			{#if upcoming.length > 0}
				<Badge variant="secondary" class="rounded-full px-2">{upcoming.length}</Badge>
			{/if}
		</h2>

		{#if upcoming.length === 0}
			<Card.Root class="bg-muted/30 border-dashed">
				<Card.Content class="p-6 text-center text-muted-foreground">
					No upcoming chores.
				</Card.Content>
			</Card.Root>
		{:else}
			<div class="space-y-3" data-testid="upcoming-list">
				{#each upcoming as scheduled (scheduled.chore.id)}
					<Card.Root>
						<Card.Content class="flex flex-row items-center gap-4">
							<button
								class="flex-shrink-0 w-12 h-12 rounded-full border-2 border-primary hover:bg-primary/10 flex items-center justify-center text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 group"
								aria-label="Complete {scheduled.chore.name}"
								onclick={() => handleCompleteClick(scheduled.chore)}
								data-testid={`complete-${scheduled.chore.id}`}
							>
								<Check class="w-8 h-8 opacity-20 group-hover:opacity-100 transition-opacity" />
							</button>

							<div class="flex-grow space-y-1.5 min-w-0">
								<h3 class="font-semibold leading-none truncate">{scheduled.chore.name}</h3>
								<div class="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
									<span>due {formatDate(scheduled.dueAt as number)}</span>
									<span class="px-1.5 py-0.5 rounded-md bg-muted"
										>{getPlayerDisplayName(
											scheduled.chore.assignee,
											storeCtx.obfuscatedState()
										)}</span
									>
									<Badge variant="secondary" class="font-normal">{scheduled.chore.points} pts</Badge
									>
								</div>
							</div>
						</Card.Content>
					</Card.Root>
				{/each}
			</div>
		{/if}
	</section>
</div>

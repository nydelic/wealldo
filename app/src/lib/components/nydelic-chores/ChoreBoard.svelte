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
	import { MoreVertical, Trash2, Info, CheckCircle2 } from 'lucide-svelte';

	import * as Card from '$lib/components/ui/card';
	import * as DropdownMenu from '$lib/components/ui/dropdown-menu';
	import * as Sheet from '$lib/components/ui/sheet';
	import { Button } from '$lib/components/ui/button';
	import { Badge } from '$lib/components/ui/badge';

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

	function showDetails(choreId: string) {
		detailedChoreId = choreId;
	}

	function deleteChore(choreId: string) {
		if (!confirm('Delete this chore? This cannot be undone.')) {
			return;
		}
		remove(choreId);
	}
</script>

<Sheet.Root
	open={!!detailedChoreId}
	onOpenChange={(open) => {
		if (!open) detailedChoreId = null;
	}}
>
	<Sheet.Content class="sm:max-w-md overflow-y-auto">
		<Sheet.Header>
			<Sheet.Title>{detailedChore?.name}</Sheet.Title>
			<Sheet.Description>Chore details and checklist</Sheet.Description>
		</Sheet.Header>

		{#if detailedChore}
			<div class="mt-6 space-y-6">
				<div class="space-y-2">
					<h3 class="text-sm font-medium text-muted-foreground">Description</h3>
					<p class="text-sm">{detailedChore.description || 'No description provided.'}</p>
				</div>

				<div class="space-y-3">
					<h3 class="text-sm font-medium text-muted-foreground">Checklist</h3>
					{#if detailedChore.checklist && detailedChore.checklist.length > 0}
						<ul class="space-y-2">
							{#each detailedChore.checklist as item, idx (idx)}
								<li class="flex items-start gap-2 text-sm">
									<CheckCircle2 class="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
									<span>{item}</span>
								</li>
							{/each}
						</ul>
					{:else}
						<p class="text-sm text-muted-foreground italic">No checklist items.</p>
					{/if}
				</div>

				<div class="pt-6 mt-6 border-t">
					<Button
						variant="destructive"
						class="w-full"
						onclick={() => {
							remove(detailedChore!.id);
							detailedChoreId = null;
						}}
					>
						<Trash2 class="w-4 h-4 mr-2" />
						Delete Chore
					</Button>
				</div>
			</div>
		{/if}
	</Sheet.Content>
</Sheet.Root>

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
						<Card.Content class="p-4 flex flex-col sm:flex-row justify-between gap-4">
							<div class="space-y-1.5">
								<h3 class="font-semibold leading-none">{scheduled.chore.name}</h3>
								<div class="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
									<Badge
										variant="outline"
										class="font-normal text-destructive border-destructive/20"
										>{scheduled.chore.points} pts</Badge
									>
									<span>due {formatDate(scheduled.dueAt as number)}</span>
									<span class="px-1.5 py-0.5 rounded-md bg-background border"
										>{getPlayerDisplayName(
											scheduled.chore.assignee,
											storeCtx.obfuscatedState()
										)}</span
									>
								</div>
							</div>
							<div class="flex items-center gap-2 self-start sm:self-center">
								<Button
									size="sm"
									variant="default"
									data-testid={`complete-${scheduled.chore.id}`}
									onclick={() => complete(scheduled.chore.id)}
								>
									{#if userPlayerId === scheduled.chore.assignee}
										Done
									{:else}
										Complete
									{/if}
								</Button>
								<DropdownMenu.Root>
									<DropdownMenu.Trigger>
										<Button variant="ghost" size="icon" class="h-8 w-8">
											<MoreVertical class="h-4 w-4" />
										</Button>
									</DropdownMenu.Trigger>
									<DropdownMenu.Content align="end">
										<DropdownMenu.Item onclick={() => showDetails(scheduled.chore.id)}>
											<Info class="mr-2 h-4 w-4" />
											Details
										</DropdownMenu.Item>
										<DropdownMenu.Separator />
										<DropdownMenu.Item
											class="text-destructive focus:text-destructive"
											onclick={() => deleteChore(scheduled.chore.id)}
										>
											<Trash2 class="mr-2 h-4 w-4" />
											Delete
										</DropdownMenu.Item>
									</DropdownMenu.Content>
								</DropdownMenu.Root>
							</div>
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
						<Card.Content class="p-4 flex flex-col sm:flex-row justify-between gap-4">
							<div class="space-y-1.5">
								<h3 class="font-semibold leading-none">{scheduled.chore.name}</h3>
								<div class="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
									<Badge variant="secondary" class="font-normal">{scheduled.chore.points} pts</Badge
									>
									<span>due {formatDate(scheduled.dueAt as number)}</span>
									<span class="px-1.5 py-0.5 rounded-md bg-muted"
										>{getPlayerDisplayName(
											scheduled.chore.assignee,
											storeCtx.obfuscatedState()
										)}</span
									>
								</div>
							</div>
							<div class="flex items-center gap-2 self-start sm:self-center">
								<Button
									size="sm"
									variant="default"
									data-testid={`complete-${scheduled.chore.id}`}
									onclick={() => complete(scheduled.chore.id)}
								>
									{#if userPlayerId === scheduled.chore.assignee}
										Done
									{:else}
										Complete
									{/if}
								</Button>
								<DropdownMenu.Root>
									<DropdownMenu.Trigger>
										<Button variant="ghost" size="icon" class="h-8 w-8">
											<MoreVertical class="h-4 w-4" />
										</Button>
									</DropdownMenu.Trigger>
									<DropdownMenu.Content align="end">
										<DropdownMenu.Item onclick={() => showDetails(scheduled.chore.id)}>
											<Info class="mr-2 h-4 w-4" />
											Details
										</DropdownMenu.Item>
										<DropdownMenu.Separator />
										<DropdownMenu.Item
											class="text-destructive focus:text-destructive"
											onclick={() => deleteChore(scheduled.chore.id)}
										>
											<Trash2 class="mr-2 h-4 w-4" />
											Delete
										</DropdownMenu.Item>
									</DropdownMenu.Content>
								</DropdownMenu.Root>
							</div>
						</Card.Content>
					</Card.Root>
				{/each}
			</div>
		{/if}
	</section>
</div>

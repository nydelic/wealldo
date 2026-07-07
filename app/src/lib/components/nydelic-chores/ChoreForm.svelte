<script lang="ts">
	import { getStoreCtx } from '$lib/context/nydelic-chores/storeContext';
	import type { Recurrence, RecurrenceKind } from '$shared/store/nydelic-chores/types/recurrence';
	import type { ChoreDefinition } from '$shared/store/nydelic-chores/types/chore-definition';
	import { emitChoreMove } from './chores';
	import { X, Plus, Save } from '@lucide/svelte';

	import * as Card from '$lib/components/ui/card';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';

	const storeCtx = getStoreCtx();

	let { chore, onsubmit: onsubmitCb }: { chore?: ChoreDefinition; onsubmit?: () => void } =
		$props();

	let name = $state('');
	let description = $state('');
	let checklist = $state<string[]>([]);
	let points = $state(1);
	let listId = $state<string>('');
	let recurrenceKind = $state<RecurrenceKind>('weekly');
	let interval = $state(1);
	let newChecklistItem = $state('');

	$effect(() => {
		if (chore) {
			name = chore.name;
			description = chore.description;
			checklist = chore.checklist ? [...chore.checklist] : [];
			points = chore.points;
			listId = chore.listId ?? '';
			recurrenceKind = chore.recurrence.kind;
			interval =
				chore.recurrence.kind !== 'none' && chore.recurrence.interval
					? chore.recurrence.interval
					: 1;
		}
	});

	const lists = $derived(Object.values(storeCtx.obfuscatedState().choreLists));

	function buildRecurrence(): Recurrence {
		switch (recurrenceKind) {
			case 'none':
				return { kind: 'none' };
			case 'daily':
				return { kind: 'daily', interval };
			case 'weekly':
				return { kind: 'weekly', interval };
			case 'monthly':
				return { kind: 'monthly', interval };
		}
	}

	function submit(event: SubmitEvent) {
		event.preventDefault();
		if (!name.trim()) {
			return;
		}

		if (chore) {
			emitChoreMove(storeCtx, {
				id: 'update-chore',
				data: {
					choreId: chore.id,
					patch: {
						name: name.trim(),
						description: description.trim(),
						points,
						listId: listId === '' ? null : listId,
						recurrence: buildRecurrence(),
						checklist: checklist.length > 0 ? checklist : null
					}
				}
			});
		} else {
			emitChoreMove(storeCtx, {
				id: 'create-chore',
				data: {
					name: name.trim(),
					description: description.trim(),
					points,
					listId: listId === '' ? null : listId,
					recurrence: buildRecurrence(),
					checklist: checklist.length > 0 ? checklist : null
				}
			});
		}

		if (!chore) {
			name = '';
			description = '';
			points = 1;
			listId = '';
			recurrenceKind = 'weekly';
			interval = 1;
			checklist = [];
		}

		if (onsubmitCb) {
			onsubmitCb();
		}
	}

	function removeChecklistItem(idx: number) {
		checklist.splice(idx, 1);
	}
</script>

<Card.Root>
	<Card.Header>
		<Card.Title>{chore ? 'Edit chore' : 'Add a chore'}</Card.Title>
		<Card.Description>
			{chore ? 'Update the task details.' : 'Create a new task for the household.'}
		</Card.Description>
	</Card.Header>
	<form onsubmit={submit} data-testid="chore-form">
		<Card.Content class="space-y-4">
			<div class="space-y-2">
				<Label>Name</Label>
				<Input type="text" bind:value={name} data-testid="chore-name" required />
			</div>

			<div class="space-y-2">
				<Label>Description</Label>
				<textarea
					class="flex min-h-[60px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
					bind:value={description}
					rows="2"
					data-testid="chore-description"></textarea>
			</div>

			<div class="space-y-2">
				<Label>Add checklist items (optional)</Label>
				<div class="flex gap-2">
					<Input
						placeholder="What needs to be done?"
						bind:value={newChecklistItem}
						onkeydown={(e) => {
							if (e.key !== 'Enter') return;
							e.preventDefault();
							if (newChecklistItem.trim()) {
								checklist.push(newChecklistItem.trim());
								newChecklistItem = '';
							}
						}}
						onblur={() => {
							if (!newChecklistItem.trim()) return;
							checklist.push(newChecklistItem.trim());
							newChecklistItem = '';
						}}
					/>
					<Button
						type="button"
						variant="secondary"
						disabled={!newChecklistItem.trim()}
						onclick={() => {
							if (newChecklistItem.trim()) {
								checklist.push(newChecklistItem.trim());
								newChecklistItem = '';
							}
						}}
					>
						Add
					</Button>
				</div>

				{#if checklist.length > 0}
					<ul class="space-y-2 mt-2">
						{#each checklist, idx (idx)}
							<li class="flex items-center gap-2">
								<Input
									type="text"
									placeholder="What needs to be done?"
									bind:value={checklist[idx]}
									class="h-8"
									onblur={(e) => {
										if (!e.currentTarget.value.trim()) {
											removeChecklistItem(idx);
										}
									}}
								/>
								<Button
									variant="ghost"
									size="icon"
									class="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10 shrink-0"
									type="button"
									onclick={() => removeChecklistItem(idx)}
									aria-label="Remove checklist item"
								>
									<X class="w-4 h-4" />
								</Button>
							</li>
						{/each}
					</ul>
				{/if}
			</div>

			<div class="grid grid-cols-2 gap-4">
				<div class="space-y-2">
					<Label>Points</Label>
					<Input type="number" min="0" step="1" bind:value={points} data-testid="chore-points" />
				</div>
				<div class="space-y-2">
					<Label>List</Label>
					<select
						class="flex h-9 w-full items-center justify-between whitespace-nowrap rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
						bind:value={listId}
						data-testid="chore-list"
					>
						<option value="">Ungrouped</option>
						{#each lists as list (list.id)}
							<option value={list.id}>{list.name}</option>
						{/each}
					</select>
				</div>
			</div>

			<div class="grid grid-cols-2 gap-4">
				<div class="space-y-2">
					<Label>Repeats</Label>
					<select
						class="flex h-9 w-full items-center justify-between whitespace-nowrap rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
						bind:value={recurrenceKind}
						data-testid="chore-recurrence"
					>
						<option value="none">Once</option>
						<option value="daily">Daily</option>
						<option value="weekly">Weekly</option>
						<option value="monthly">Monthly</option>
					</select>
				</div>
				{#if recurrenceKind !== 'none'}
					<div class="space-y-2">
						<Label>Every</Label>
						<Input
							type="number"
							min="1"
							step="1"
							bind:value={interval}
							data-testid="chore-interval"
						/>
					</div>
				{/if}
			</div>
		</Card.Content>
		<Card.Footer class="justify-end">
			<Button type="submit" data-testid="chore-submit" class="w-full sm:w-auto">
				{#if chore}
					<Save class="w-4 h-4 mr-2" />
					Save changes
				{:else}
					<Plus class="w-4 h-4 mr-2" />
					Add chore
				{/if}
			</Button>
		</Card.Footer>
	</form>
</Card.Root>

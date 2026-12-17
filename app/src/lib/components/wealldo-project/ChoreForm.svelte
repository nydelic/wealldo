<script lang="ts">
	import { untrack } from 'svelte';
	import { getStoreCtx } from '#lib/context/wealldo-project/storeContext.js';
	import type { Recurrence, RecurrenceKind } from '$shared/store/wealldo-project/types/recurrence';
	import type { ChoreDefinition } from '$shared/store/wealldo-project/types/chore-definition';
	import getPlayerIdFromUser from '$shared/store/wealldo-project/aggregators/getPlayerIdFromUser';
	import AssigneePoolSelector from './AssigneePoolSelector.svelte';
	import { emitChoreMove } from './chores';
	import X from '@lucide/svelte/icons/x';
	import Plus from '@lucide/svelte/icons/plus';
	import Save from '@lucide/svelte/icons/save';

	import * as Card from '#lib/components/ui/card/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import * as Field from '#lib/components/ui/field/index.js';
	import * as Select from '#lib/components/ui/select/index.js';
	import { Textarea } from '#lib/components/ui/textarea/index.js';
	import { z } from 'zod';

	const commonFields = {
		name: z.string().min(1),
		description: z.string(),
		points: z.number().min(0),
		listId: z.string().nullable().optional(),
		checklist: z.array(z.string()).nullable()
	};

	const RecurrenceSchema = z.union([
		z.object({ kind: z.literal('none') }),
		z.object({ kind: z.literal('daily'), interval: z.number().min(1) }),
		z.object({ kind: z.literal('weekly'), interval: z.number().min(1) }),
		z.object({ kind: z.literal('monthly'), interval: z.number().min(1) }),
		z.object({ kind: z.literal('continuous') })
	]);

	const CreateChoreSchema = z.union([
		z.object({
			...commonFields,
			kind: z.literal('continuous')
		}),
		z.object({
			...commonFields,
			kind: z.literal('scheduled'),
			recurrence: RecurrenceSchema,
			anchorDate: z.number().optional(),
			schedulingStrategy: z.enum(['balanced', 'score_only']),
			assigneePool: z.array(z.string().min(1)).min(1).nullable().optional()
		}),
		z.object({
			...commonFields,
			kind: z.literal('scheduled'),
			recurrence: RecurrenceSchema,
			anchorDate: z.number().optional(),
			schedulingStrategy: z.literal('fixed'),
			assignee: z.string().min(1)
		})
	]);

	type CreateChorePayload = z.infer<typeof CreateChoreSchema>;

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
	let schedulingStrategy = $state<'balanced' | 'score_only' | 'fixed'>('balanced');
	let assigneeId = $state<string>('');
	let assigneePool = $state<string[] | null>(null);
	let initializedChoreId = $state<string | null>(null);

	// Initialize edit fields once per chore id so live WebSocket updates do not overwrite unsaved edits
	$effect(() => {
		const target = chore;
		if (!target) {
			initializedChoreId = null;
			return;
		}
		if (target.id === initializedChoreId) return;

		untrack(() => {
			initializedChoreId = target.id;
			name = target.name;
			description = target.description;
			checklist = target.checklist ? [...target.checklist] : [];
			points = target.points;
			listId = target.listId ?? '';
			if (target.kind === 'scheduled') {
				recurrenceKind = target.recurrence.kind;
				interval =
					target.recurrence.kind !== 'none' && 'interval' in target.recurrence
						? target.recurrence.interval
						: 1;
				schedulingStrategy = target.schedulingStrategy || 'balanced';
				assigneeId = target.assignee || '';
				const playerMap = storeCtx.obfuscatedState().player;
				const validInitialPool =
					target.schedulingStrategy !== 'fixed' &&
					target.assigneePool &&
					target.assigneePool.length > 0
						? target.assigneePool.filter((id) => Object.hasOwn(playerMap, id))
						: [];
				assigneePool = validInitialPool.length > 0 ? validInitialPool : null;
			} else {
				recurrenceKind = 'continuous';
				interval = 1;
				assigneePool = null;
			}
		});
	});

	const lists = $derived(Object.values(storeCtx.obfuscatedState().choreLists));
	const players = $derived(
		Object.entries(storeCtx.obfuscatedState().player).map(([id, p]) => ({
			...p,
			id
		}))
	);
	const userPlayerId = $derived(
		getPlayerIdFromUser(storeCtx.meta().userId, storeCtx.obfuscatedState())
	);

	const validPlayerIds = $derived(new Set(players.map((p) => p.id)));
	const validAssigneePool = $derived(
		assigneePool === null ? null : assigneePool.filter((id) => validPlayerIds.has(id))
	);

	const isPoolInvalid = $derived(
		recurrenceKind !== 'continuous' &&
			schedulingStrategy !== 'fixed' &&
			players.length > 1 &&
			validAssigneePool !== null &&
			validAssigneePool.length === 0
	);
	const isFixedAssigneeMissing = $derived(
		recurrenceKind !== 'continuous' && schedulingStrategy === 'fixed' && !assigneeId
	);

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
			case 'continuous':
				return { kind: 'continuous' };
		}
	}

	function submit(event: SubmitEvent) {
		event.preventDefault();
		if (!name.trim() || isPoolInvalid || isFixedAssigneeMissing) {
			return;
		}

		let baseData = {
			name: name.trim(),
			description: description.trim(),
			points,
			listId: listId === '' ? null : listId,
			checklist: checklist.length > 0 ? checklist : null
		};

		let actionData: CreateChorePayload;
		if (recurrenceKind === 'continuous') {
			actionData = { ...baseData, kind: 'continuous' };
		} else {
			if (schedulingStrategy === 'fixed') {
				actionData = {
					...baseData,
					kind: 'scheduled',
					recurrence: buildRecurrence(),
					schedulingStrategy,
					assignee: assigneeId
				};
			} else {
				actionData = {
					...baseData,
					kind: 'scheduled',
					recurrence: buildRecurrence(),
					schedulingStrategy,
					assigneePool:
						players.length > 1 && validAssigneePool && validAssigneePool.length > 0
							? [...validAssigneePool]
							: null
				};
			}
		}

		const parsed = CreateChoreSchema.safeParse(actionData);
		if (!parsed.success) {
			console.error('Invalid chore payload', parsed.error);
			return;
		}

		const validatedData = parsed.data;

		if (chore) {
			emitChoreMove(storeCtx, {
				id: 'update-chore',
				data: {
					choreId: chore.id,
					patch: validatedData
				}
			});
		} else {
			emitChoreMove(storeCtx, {
				id: 'create-chore',
				data: validatedData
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
			schedulingStrategy = 'balanced';
			assigneeId = '';
			assigneePool = null;
		}

		if (onsubmitCb) {
			onsubmitCb();
		}
	}

	function removeChecklistItem(idx: number) {
		checklist.splice(idx, 1);
	}
</script>

<form onsubmit={submit} data-testid="chore-form">
	<Field.Group>
		<Card.Content class="space-y-4">
			<Field.Field>
				<Field.Label>Name</Field.Label>
				<Input type="text" bind:value={name} data-testid="chore-name" required />
			</Field.Field>

			<Field.Field>
				<Field.Label>Description</Field.Label>
				<Textarea bind:value={description} rows={2} data-testid="chore-description" />
			</Field.Field>

			<Field.Field>
				<Field.Label>Add checklist items (optional)</Field.Label>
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
									onblur={(e) => {
										if (!e.currentTarget.value.trim()) {
											removeChecklistItem(idx);
										}
									}}
								/>
								<Button
									variant="destructive"
									size="icon"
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
			</Field.Field>

			<div class="grid grid-cols-2 gap-4">
				<Field.Field>
					<Field.Label>Points</Field.Label>
					<Input type="number" min="0" step="1" bind:value={points} data-testid="chore-points" />
				</Field.Field>
				<Field.Field>
					<Field.Label>List</Field.Label>
					<Select.Root type="single" bind:value={listId}>
						<Select.Trigger data-testid="chore-list">
							<span>
								{listId ? lists.find((l) => l.id === listId)?.name || 'Ungrouped' : 'Ungrouped'}
							</span>
						</Select.Trigger>
						<Select.Content>
							<Select.Item value="">Ungrouped</Select.Item>
							{#each lists as list (list.id)}
								<Select.Item value={list.id}>{list.name}</Select.Item>
							{/each}
						</Select.Content>
					</Select.Root>
				</Field.Field>
			</div>

			<div class="grid grid-cols-2 gap-4">
				<Field.Field>
					<Field.Label>Repeats</Field.Label>
					<Select.Root type="single" bind:value={recurrenceKind}>
						<Select.Trigger data-testid="chore-recurrence">
							<span>
								{{
									none: 'Once',
									daily: 'Daily',
									weekly: 'Weekly',
									monthly: 'Monthly',
									continuous: 'Continuous'
								}[recurrenceKind]}
							</span>
						</Select.Trigger>
						<Select.Content>
							<Select.Item value="none">Once</Select.Item>
							<Select.Item value="daily">Daily</Select.Item>
							<Select.Item value="weekly">Weekly</Select.Item>
							<Select.Item value="monthly">Monthly</Select.Item>
							<Select.Item value="continuous">Continuous</Select.Item>
						</Select.Content>
					</Select.Root>
				</Field.Field>
				{#if recurrenceKind !== 'none' && recurrenceKind !== 'continuous'}
					<Field.Field>
						<Field.Label>Every</Field.Label>
						<Input
							type="number"
							min="1"
							step="1"
							bind:value={interval}
							data-testid="chore-interval"
						/>
					</Field.Field>
				{/if}
			</div>

			{#if recurrenceKind !== 'continuous'}
				<div class="grid grid-cols-2 gap-4">
					<Field.Field>
						<Field.Label>Assignment Strategy</Field.Label>
						<Select.Root type="single" bind:value={schedulingStrategy}>
							<Select.Trigger data-testid="chore-strategy">
								<span>
									{{
										balanced: 'Balanced (Default)',
										score_only: 'Lowest Score Only',
										fixed: 'Fixed Assignee'
									}[schedulingStrategy]}
								</span>
							</Select.Trigger>
							<Select.Content>
								<Select.Item value="balanced">Balanced (Default)</Select.Item>
								<Select.Item value="score_only">Lowest Score Only</Select.Item>
								<Select.Item value="fixed">Fixed Assignee</Select.Item>
							</Select.Content>
						</Select.Root>
					</Field.Field>

					{#if schedulingStrategy === 'fixed'}
						<Field.Field>
							<Field.Label>Assignee</Field.Label>
							<Select.Root type="single" bind:value={assigneeId}>
								<Select.Trigger data-testid="chore-assignee">
									<span>
										{assigneeId
											? players.find((p) => p.id === assigneeId)?.displayName || 'Select assignee'
											: 'Select assignee'}
									</span>
								</Select.Trigger>
								<Select.Content>
									{#each players as p (p.id)}
										<Select.Item value={p.id}>{p.displayName}</Select.Item>
									{/each}
								</Select.Content>
							</Select.Root>
						</Field.Field>
					{/if}
				</div>

				{#if schedulingStrategy !== 'fixed' && players.length > 1}
					<Field.Field>
						<Field.Label>Eligible Members</Field.Label>
						<AssigneePoolSelector
							bind:assigneePool
							{players}
							{userPlayerId}
							currentAssigneeId={chore?.kind === 'scheduled' ? chore.assignee : null}
						/>
					</Field.Field>
				{/if}
			{/if}
		</Card.Content>
		<Card.Footer>
			<Button
				type="submit"
				data-testid="chore-submit"
				class="w-full"
				disabled={isPoolInvalid || isFixedAssigneeMissing}
			>
				{#if chore}
					<Save class="w-4 h-4 mr-2" />
					Save changes
				{:else}
					<Plus class="w-4 h-4 mr-2" />
					Add chore
				{/if}
			</Button>
		</Card.Footer>
	</Field.Group>
</form>

<script lang="ts">
	import { getStoreCtx } from '#lib/context/wealldo-project/storeContext.js';
	import { getChoresByList } from '$shared/store/wealldo-project/aggregators/getChoresByList';
	import { emitChoreMove } from './chores';
	import { Input } from '#lib/components/ui/input/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Card from '#lib/components/ui/card/index.js';
	import * as AlertDialog from '#lib/components/ui/alert-dialog/index.js';
	import * as Dialog from '#lib/components/ui/dialog/index.js';
	import * as Field from '#lib/components/ui/field/index.js';
	import Trash2 from '@lucide/svelte/icons/trash';
	import Pencil from '@lucide/svelte/icons/pencil';
	import Users from '@lucide/svelte/icons/users';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import * as Tooltip from '#lib/components/ui/tooltip/index.js';
	import { getPlayerDisplayName } from '$shared/store/wealldo-project/aggregators/getPlayerDisplayName';
	import {
		getEligiblePlayerIds,
		hasRestrictedAssigneePool
	} from '$shared/store/wealldo-project/aggregators/getEligiblePlayerIds';
	import ChoreForm from './ChoreForm.svelte';

	const storeCtx = getStoreCtx();

	let newListName = $state('');
	let newListDescription = $state('');
	let deleteListId = $state<string | null>(null);
	let editChoreId = $state<string | null>(null);
	let deleteChoreId = $state<string | null>(null);

	const groups = $derived(getChoresByList(storeCtx.obfuscatedState()));

	function createList(event: SubmitEvent) {
		event.preventDefault();
		if (!newListName.trim()) {
			return;
		}
		emitChoreMove(storeCtx, {
			id: 'create-chore-list',
			data: { name: newListName.trim(), description: newListDescription.trim() }
		});
		newListName = '';
		newListDescription = '';
	}

	function deleteList(listId: string) {
		emitChoreMove(storeCtx, { id: 'delete-chore-list', data: { listId } });
	}

	function deleteChore(choreId: string) {
		emitChoreMove(storeCtx, { id: 'delete-chore', data: { choreId } });
	}
</script>

<section class="space-y-6">
	<form onsubmit={createList}>
		<Field.Group class="flex flex-col sm:flex-row gap-3 items-start">
			<Field.Field class="flex-1 min-w-[8rem]">
				<Input
					type="text"
					placeholder="New list name"
					bind:value={newListName}
					data-testid="list-name"
				/>
			</Field.Field>
			<Field.Field class="flex-1 min-w-[8rem]">
				<Input
					type="text"
					placeholder="Description (optional)"
					bind:value={newListDescription}
					data-testid="list-description"
				/>
			</Field.Field>
			<Field.Field>
				<Button type="submit" data-testid="list-submit" class="w-full sm:w-auto">Add list</Button>
			</Field.Field>
		</Field.Group>
	</form>

	<div class="grid gap-4 sm:grid-cols-2">
		{#each groups as group (group.list?.id ?? 'ungrouped')}
			<Card.Root>
				<Card.Header class="flex flex-row items-start justify-between">
					<div class="space-y-1">
						<Card.Title>
							{group.list ? group.list.name : 'Ungrouped'}
						</Card.Title>
						<Card.Description>
							{group.chores.length} chore(s)
						</Card.Description>
					</div>
					{#if group.list}
						<Button
							variant="destructive"
							size="icon"
							onclick={() => (deleteListId = group.list!.id)}
							aria-label="Delete list"
						>
							<Trash2 class="w-4 h-4" />
						</Button>
					{/if}
				</Card.Header>
				<Card.Content>
					{#if group.list?.description}
						<p class="text-sm text-muted-foreground mb-3">{group.list.description}</p>
					{/if}
					{#if group.chores.length > 0}
						<ul class="space-y-1 text-sm text-muted-foreground">
							{#each group.chores as chore (chore.id)}
								<li class="flex items-center gap-2 group">
									<div class="w-1.5 h-1.5 rounded-full bg-muted-foreground/30 shrink-0"></div>
									<span class="text-foreground flex-1 truncate">{chore.name}</span>
									{#if chore.kind === 'scheduled' && hasRestrictedAssigneePool(storeCtx.obfuscatedState(), chore)}
										{@const eligibleIds = getEligiblePlayerIds(
											storeCtx.obfuscatedState(),
											chore.assigneePool
										)}
										{@const poolNames = eligibleIds
											.map((id) => getPlayerDisplayName(id, storeCtx.obfuscatedState()))
											.join(', ')}
										<Tooltip.Root>
											<Tooltip.Trigger
												type="button"
												class="inline-flex cursor-default shrink-0"
												data-testid={`manage-pool-badge-${chore.id}`}
											>
												<Badge variant="outline" class="gap-1 text-muted-foreground">
													<Users class="w-3 h-3" />
													{eligibleIds.length}
												</Badge>
											</Tooltip.Trigger>
											<Tooltip.Content>
												<p>Rotation: {poolNames}</p>
											</Tooltip.Content>
										</Tooltip.Root>
									{/if}
									<span class="text-muted-foreground/70 text-xs shrink-0">
										({chore.points} pts)
									</span>
									<div class="flex gap-1 items-center shrink-0">
										<Button
											variant="outline"
											size="icon"
											onclick={() => (editChoreId = chore.id)}
											aria-label="Edit chore"
										>
											<Pencil class="w-4 h-4" />
										</Button>
										<Button
											variant="destructive"
											size="icon"
											onclick={() => (deleteChoreId = chore.id)}
											aria-label="Delete chore"
										>
											<Trash2 class="w-4 h-4" />
										</Button>
									</div>
								</li>
							{/each}
						</ul>
					{:else}
						<p class="text-sm text-muted-foreground italic">No chores in this list.</p>
					{/if}
				</Card.Content>
			</Card.Root>
		{/each}
	</div>

	<AlertDialog.Root
		open={!!deleteListId}
		onOpenChange={(o) => {
			if (!o) deleteListId = null;
		}}
	>
		<AlertDialog.Content>
			<AlertDialog.Header>
				<AlertDialog.Title>Delete list?</AlertDialog.Title>
				<AlertDialog.Description>
					Are you sure you want to delete this list? Chores within it will become ungrouped.
				</AlertDialog.Description>
			</AlertDialog.Header>
			<AlertDialog.Footer>
				<AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
				<AlertDialog.Action
					onclick={() => {
						if (deleteListId) deleteList(deleteListId);
						deleteListId = null;
					}}
				>
					Delete
				</AlertDialog.Action>
			</AlertDialog.Footer>
		</AlertDialog.Content>
	</AlertDialog.Root>

	<AlertDialog.Root
		open={!!deleteChoreId}
		onOpenChange={(o) => {
			if (!o) deleteChoreId = null;
		}}
	>
		<AlertDialog.Content>
			<AlertDialog.Header>
				<AlertDialog.Title>Delete chore?</AlertDialog.Title>
				<AlertDialog.Description>
					Are you sure you want to delete this chore? This action cannot be undone.
				</AlertDialog.Description>
			</AlertDialog.Header>
			<AlertDialog.Footer>
				<AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
				<AlertDialog.Action
					onclick={() => {
						if (deleteChoreId) deleteChore(deleteChoreId);
						deleteChoreId = null;
					}}
				>
					Delete
				</AlertDialog.Action>
			</AlertDialog.Footer>
		</AlertDialog.Content>
	</AlertDialog.Root>

	<Dialog.Root
		open={!!editChoreId}
		onOpenChange={(o) => {
			if (!o) editChoreId = null;
		}}
	>
		<Dialog.Content
			class="sm:max-w-md p-0 border-none bg-transparent shadow-none max-h-[90vh] overflow-y-auto"
		>
			<Dialog.Title class="sr-only">Edit Chore</Dialog.Title>
			{#if editChoreId}
				<Card.Root>
					<Card.Header>
						<Card.Title>Edit a chore</Card.Title>
						<Card.Description>Update the details for this task.</Card.Description>
					</Card.Header>
					<ChoreForm
						chore={storeCtx.obfuscatedState().choreDefinitions[editChoreId]}
						onsubmit={() => (editChoreId = null)}
					/>
				</Card.Root>
			{/if}
		</Dialog.Content>
	</Dialog.Root>
</section>

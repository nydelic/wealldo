<script lang="ts">
	import { getStoreCtx } from '$lib/context/nydelic-chores/storeContext';
	import { getChoresByList } from '$shared/store/nydelic-chores/aggregators/getChoresByList';
	import { emitChoreMove } from './chores';
	import { Input } from '$lib/components/ui/input';
	import { Button } from '$lib/components/ui/button';
	import * as Card from '$lib/components/ui/card';
	import * as AlertDialog from '$lib/components/ui/alert-dialog';
	import { Trash2 } from '@lucide/svelte';

	const storeCtx = getStoreCtx();

	let newListName = $state('');
	let newListDescription = $state('');
	let deleteListId = $state<string | null>(null);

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
</script>

<section class="space-y-6">
	<form class="flex flex-col sm:flex-row gap-3 items-start" onsubmit={createList}>
		<Input
			type="text"
			placeholder="New list name"
			bind:value={newListName}
			data-testid="list-name"
			class="flex-1 min-w-[8rem]"
		/>
		<Input
			type="text"
			placeholder="Description (optional)"
			bind:value={newListDescription}
			data-testid="list-description"
			class="flex-1 min-w-[8rem]"
		/>
		<Button type="submit" data-testid="list-submit" class="w-full sm:w-auto">Add list</Button>
	</form>

	<div class="grid gap-4 sm:grid-cols-2">
		{#each groups as group (group.list?.id ?? 'ungrouped')}
			<Card.Root>
				<Card.Header class="flex flex-row items-start justify-between space-y-0 pb-2">
					<div class="space-y-1">
						<Card.Title class="text-base font-semibold">
							{group.list ? group.list.name : 'Ungrouped'}
						</Card.Title>
						<Card.Description>
							{group.chores.length} chore(s)
						</Card.Description>
					</div>
					{#if group.list}
						<Button
							variant="ghost"
							size="icon"
							class="text-destructive hover:bg-destructive/10 hover:text-destructive h-8 w-8 -mr-2"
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
								<li class="flex items-center gap-2">
									<div class="w-1.5 h-1.5 rounded-full bg-muted-foreground/30 shrink-0"></div>
									<span class="text-foreground">{chore.name}</span>
									<span class="text-muted-foreground/70 text-xs shrink-0">({chore.points} pts)</span
									>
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
				<AlertDialog.Description
					>Are you sure you want to delete this list? Chores within it will become ungrouped.</AlertDialog.Description
				>
			</AlertDialog.Header>
			<AlertDialog.Footer>
				<AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
				<AlertDialog.Action
					class="bg-destructive text-destructive-foreground hover:bg-destructive/90"
					onclick={() => {
						if (deleteListId) deleteList(deleteListId);
						deleteListId = null;
					}}>Delete</AlertDialog.Action
				>
			</AlertDialog.Footer>
		</AlertDialog.Content>
	</AlertDialog.Root>
</section>

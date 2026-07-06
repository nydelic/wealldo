<script lang="ts">
	import { getStoreCtx } from '$lib/context/nydelic-chores/storeContext';
	import { getChoresByList } from '$shared/store/nydelic-chores/aggregators/getChoresByList';
	import { emitChoreMove } from './chores';
	import { Input } from '$lib/components/ui/input';
	import { Button } from '$lib/components/ui/button';

	const storeCtx = getStoreCtx();

	let newListName = $state('');
	let newListDescription = $state('');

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

<section class="flex flex-col gap-2.5">
	<h2 class="m-0 text-lg font-bold">Lists</h2>
	<form class="flex flex-wrap gap-2" onsubmit={createList}>
		<Input
			type="text"
			placeholder="New list name"
			bind:value={newListName}
			data-testid="list-name"
			class="flex-1 min-w-[8rem]"
		/>
		<Input
			type="text"
			placeholder="Description"
			bind:value={newListDescription}
			data-testid="list-description"
			class="flex-1 min-w-[8rem]"
		/>
		<Button
			type="submit"
			data-testid="list-submit"
			class="bg-[#2c2c2c] hover:bg-[#4a3b2b] text-white">Add list</Button
		>
	</form>

	{#each groups as group (group.list?.id ?? 'ungrouped')}
		<div class="border border-[#e0e0e0] rounded-lg py-2.5 px-3 bg-white">
			<div class="flex items-center gap-2.5">
				<strong>{group.list ? group.list.name : 'Ungrouped'}</strong>
				<span class="text-[0.78rem] text-[#666]">{group.chores.length} chore(s)</span>
				{#if group.list}
					<Button
						variant="ghost"
						class="ml-auto text-[#2c2c2c] hover:bg-transparent h-auto p-0"
						onclick={() => deleteList(group.list!.id)}>Delete list</Button
					>
				{/if}
			</div>
			{#if group.list?.description}
				<p class="my-1 text-[0.82rem] text-[#444]">{group.list.description}</p>
			{/if}
			<ul class="list-disc mt-1.5 pl-5 text-[0.85rem]">
				{#each group.chores as chore (chore.id)}
					<li>{chore.name} <span class="text-[#777]">({chore.points} pts)</span></li>
				{/each}
			</ul>
		</div>
	{/each}
</section>

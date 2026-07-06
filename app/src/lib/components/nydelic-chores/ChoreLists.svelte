<script lang="ts">
	import { getStoreCtx } from '$lib/context/nydelic-chores/storeContext';
	import { getChoresByList } from '$shared/store/nydelic-chores/aggregators/getChoresByList';
	import { emitChoreMove } from './chores';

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

<section class="lists">
	<h2>Lists</h2>
	<form class="list-form" onsubmit={createList}>
		<input
			type="text"
			placeholder="New list name"
			bind:value={newListName}
			data-testid="list-name"
		/>
		<input
			type="text"
			placeholder="Description"
			bind:value={newListDescription}
			data-testid="list-description"
		/>
		<button type="submit" data-testid="list-submit">Add list</button>
	</form>

	{#each groups as group (group.list?.id ?? 'ungrouped')}
		<div class="list-group">
			<div class="list-header">
				<strong>{group.list ? group.list.name : 'Ungrouped'}</strong>
				<span class="count">{group.chores.length} chore(s)</span>
				{#if group.list}
					<button class="ghost" onclick={() => deleteList(group.list!.id)}>Delete list</button>
				{/if}
			</div>
			{#if group.list?.description}
				<p class="list-desc">{group.list.description}</p>
			{/if}
			<ul>
				{#each group.chores as chore (chore.id)}
					<li>{chore.name} <span class="pts">({chore.points} pts)</span></li>
				{/each}
			</ul>
		</div>
	{/each}
</section>

<style>
	.lists {
		display: flex;
		flex-direction: column;
		gap: 0.6rem;
	}
	h2 {
		margin: 0;
		font-size: 1.1rem;
	}
	.list-form {
		display: flex;
		gap: 0.4rem;
		flex-wrap: wrap;
	}
	.list-form input {
		flex: 1;
		min-width: 8rem;
	}
	.list-group {
		border: 1px solid #e0e0e0;
		border-radius: 0.5rem;
		padding: 0.6rem 0.8rem;
		background: #fff;
	}
	.list-header {
		display: flex;
		align-items: center;
		gap: 0.6rem;
	}
	.count {
		font-size: 0.78rem;
		color: #666;
	}
	.list-desc {
		margin: 0.2rem 0;
		font-size: 0.82rem;
		color: #444;
	}
	ul {
		list-style: disc;
		margin: 0.3rem 0 0;
		padding-left: 1.2rem;
		font-size: 0.85rem;
	}
	.pts {
		color: #777;
	}
	button {
		padding: 0.35rem 0.7rem;
		border-radius: 0.35rem;
		border: 1px solid #2c2c2c;
		background: #2c2c2c;
		color: white;
		cursor: pointer;
		font-size: 0.8rem;
	}
	button.ghost {
		background: transparent;
		color: #2c2c2c;
		margin-left: auto;
	}
</style>

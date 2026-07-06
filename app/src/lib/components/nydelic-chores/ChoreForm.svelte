<script lang="ts">
	import { getStoreCtx } from '$lib/context/nydelic-chores/storeContext';
	import type {
		Recurrence,
		RecurrenceKind
	} from '$shared/store/nydelic-chores/types/recurrence';
	import { emitChoreMove } from './chores';

	const storeCtx = getStoreCtx();

	let name = $state('');
	let description = $state('');
	let checklist = $state<string[]>([]);
	let points = $state(1);
	let listId = $state<string>('');
	let recurrenceKind = $state<RecurrenceKind>('weekly');
	let interval = $state(1);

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
		name = '';
		description = '';
		points = 1;
		listId = '';
		recurrenceKind = 'weekly';
		interval = 1;
		checklist = [];
	}

	function removeChecklistItem(idx: number) {
		checklist.splice(idx, 1);
	}
</script>

<form class="chore-form" onsubmit={submit} data-testid="chore-form">
	<h3>Add a chore</h3>
	<label>
		Name
		<input type="text" bind:value={name} data-testid="chore-name" required />
	</label>
	<label>
		Description
		<textarea bind:value={description} rows="2" data-testid="chore-description"></textarea>
	</label>
	<label>
		Add checklist items (optional)
		<input
			placeholder="What needs to be done?"
			onkeydown={(e) => {
				if (e.key !== 'Enter') return;
				e.preventDefault();
				checklist.push(e.currentTarget.value);
				e.currentTarget.value = '';
			}}
			onblur={(e) => {
				if (!e.currentTarget.value.trim()) return;
				checklist.push(e.currentTarget.value);
				e.currentTarget.value = '';
			}}
		/>
	</label>
	<ul class="checklist">
		{#each checklist, idx (idx)}
			<li>
				<input
					type="text"
					placeholder="What needs to be done?"
					bind:value={checklist[idx]}
					onblur={(e) => {
						if (!e.currentTarget.value.trim()) {
							removeChecklistItem(idx);
						}
					}}
				/>
				<button
					type="button"
					onclick={() => {
						removeChecklistItem(idx);
					}}
					aria-label="Remove checklist item"
				>
					&times;
				</button>
			</li>
		{/each}
	</ul>
	<div class="row">
		<label>
			Points
			<input type="number" min="0" step="1" bind:value={points} data-testid="chore-points" />
		</label>
		<label>
			List
			<select bind:value={listId} data-testid="chore-list">
				<option value="">Ungrouped</option>
				{#each lists as list (list.id)}
					<option value={list.id}>{list.name}</option>
				{/each}
			</select>
		</label>
	</div>
	<div class="row">
		<label>
			Repeats
			<select bind:value={recurrenceKind} data-testid="chore-recurrence">
				<option value="none">Once</option>
				<option value="daily">Daily</option>
				<option value="weekly">Weekly</option>
				<option value="monthly">Monthly</option>
			</select>
		</label>
		{#if recurrenceKind !== 'none'}
			<label>
				Every
				<input type="number" min="1" step="1" bind:value={interval} data-testid="chore-interval" />
			</label>
		{/if}
	</div>
	<button type="submit" data-testid="chore-submit">Add chore</button>
</form>

<style>
	.chore-form {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		padding: 1rem;
		border: 1px solid #ddd;
		border-radius: 0.5rem;
		background: #fff;
	}
	.chore-form h3 {
		margin: 0;
	}
	.chore-form label {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		font-size: 0.85rem;
	}
	.row {
		display: flex;
		gap: 0.75rem;
	}
	.row label {
		flex: 1;
	}
	button {
		align-self: flex-start;
		padding: 0.4rem 0.9rem;
		border-radius: 0.35rem;
		border: 1px solid #444;
		background: #2c2c2c;
		color: white;
		cursor: pointer;
	}

	.checklist {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
	}

	.checklist li {
		display: flex;
		gap: 0.5rem;
	}
	.checklist button {
		padding: 0.1rem 0.4rem;
		border-radius: 0.35rem;
		border: 1px solid #444;
		background: #d9534f;
		color: white;
		cursor: pointer;
		font-size: 0.8rem;
	}

	.checklist input[type='text'] {
		flex: 1;
		padding: 0.25em 0.5em;
		margin: -0.2em 0;
		border: none;
		background: #f5f5f5;
		border-radius: 0.25rem;
		font-size: 0.7rem;
	}
</style>

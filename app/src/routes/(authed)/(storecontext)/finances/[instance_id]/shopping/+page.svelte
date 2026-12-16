<script lang="ts">
	import { getStoreCtx } from '#lib/context/wealldo-project/storeContext.js';
	import { getPlayerDisplayName } from '$shared/store/wealldo-project/aggregators/getPlayerDisplayName';
	import * as Card from '#lib/components/ui/card/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Dialog from '#lib/components/ui/dialog/index.js';
	import * as AlertDialog from '#lib/components/ui/alert-dialog/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import { Label } from '#lib/components/ui/label/index.js';
	import getPlayerIdFromUser from '$shared/store/wealldo-project/aggregators/getPlayerIdFromUser';
	import ShoppingCart from '@lucide/svelte/icons/shopping-cart';
	import Plus from '@lucide/svelte/icons/plus';
	import Trash2 from '@lucide/svelte/icons/trash';
	import { emitChoreMove } from '#lib/components/wealldo-project/chores.js';
	import BeneficiarySelector from '../BeneficiarySelector.svelte';

	const storeCtx = getStoreCtx();

	let storeState = $derived(storeCtx.obfuscatedState());
	let items = $derived(
		(storeState.finances?.shoppingList || []).filter((i) => i.status === 'needed')
	);
	let previousItems = $derived(storeState.finances?.previousShoppingItems || []);

	let userPlayerId = $derived(getPlayerIdFromUser(storeCtx.meta().userId, storeState));
	let allPlayerIds = $derived(Object.keys(storeState.player));

	let newItemName = $state('');

	// Mark as Bought / Direct Expense State
	let showBoughtDialog = $state(false);
	let isDirectExpense = $state(false);
	let boughtItemId = $state<string | null>(null);
	let boughtItemName = $state('');
	let boughtAmount = $state('');
	let boughtBeneficiaries = $state<string[]>([]);

	// Delete State
	let showDeleteConfirm = $state(false);
	let itemToDeleteId = $state<string | null>(null);
	let itemToDeleteType = $state<'active' | 'previous' | null>(null);

	function confirmDelete(id: string, type: 'active' | 'previous') {
		itemToDeleteId = id;
		itemToDeleteType = type;
		showDeleteConfirm = true;
	}

	function performDelete() {
		if (itemToDeleteId && itemToDeleteType) {
			if (itemToDeleteType === 'active') {
				emitChoreMove(storeCtx, { id: 'delete-shopping-item', data: { itemId: itemToDeleteId } });
			} else {
				emitChoreMove(storeCtx, {
					id: 'delete-previous-shopping-item',
					data: { itemId: itemToDeleteId }
				});
			}
			showDeleteConfirm = false;
			itemToDeleteId = null;
			itemToDeleteType = null;
		}
	}

	function handleAddItem(e: Event) {
		e.preventDefault();
		if (!newItemName.trim()) return;

		emitChoreMove(storeCtx, {
			id: 'add-shopping-item',
			data: {
				name: newItemName.trim(),
				addedById: userPlayerId as string
			}
		});

		newItemName = '';
	}

	function openBoughtDialog(id: string, name: string) {
		isDirectExpense = false;
		boughtItemId = id;
		boughtItemName = name;
		boughtAmount = '';
		boughtBeneficiaries = [...allPlayerIds];
		showBoughtDialog = true;
	}

	function openDirectExpenseDialog(name: string) {
		isDirectExpense = true;
		boughtItemId = null;
		boughtItemName = name;
		boughtAmount = '';
		boughtBeneficiaries = [...allPlayerIds];
		showBoughtDialog = true;
	}

	function handleMarkBought(e: Event) {
		e.preventDefault();

		const amountCents = Math.round(parseFloat(boughtAmount) * 100);
		if (isNaN(amountCents) || amountCents <= 0) return;
		if (boughtBeneficiaries.length === 0) return;

		if (isDirectExpense) {
			emitChoreMove(storeCtx, {
				id: 'add-expense',
				data: {
					description: boughtItemName,
					amount: amountCents,
					payeeId: userPlayerId as string,
					beneficiaryIds: boughtBeneficiaries
				}
			});
		} else {
			if (!boughtItemId) return;
			emitChoreMove(storeCtx, {
				id: 'mark-shopping-item-bought',
				data: {
					itemId: boughtItemId,
					amount: amountCents,
					payeeId: userPlayerId as string,
					beneficiaryIds: boughtBeneficiaries
				}
			});
		}

		showBoughtDialog = false;
		boughtItemId = null;
	}

	function handleAddFromPrevious(id: string, name: string) {
		emitChoreMove(storeCtx, {
			id: 'add-shopping-item',
			data: {
				name: name,
				addedById: userPlayerId as string,
				previousItemId: id
			}
		});
	}
</script>

<div class="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
	<h1 class="text-3xl font-bold tracking-tight">Shopping List</h1>
</div>

<Card.Root class="mb-6">
	<Card.Content>
		<form onsubmit={handleAddItem} class="flex gap-2">
			<Input bind:value={newItemName} placeholder="Add a new item..." required />
			<Button type="submit">
				<Plus class="w-4 h-4 mr-2" /> Add
			</Button>
		</form>
	</Card.Content>
</Card.Root>

{#if items.length === 0}
	<Card.Root class="border-dashed">
		<Card.Content
			class="flex flex-col items-center justify-center p-12 text-center text-muted-foreground"
		>
			<ShoppingCart class="w-12 h-12 mb-4 opacity-50" />
			<h3 class="text-lg font-medium text-foreground">Your shopping list is empty</h3>
			<p class="text-sm">Need something? Add it above.</p>
		</Card.Content>
	</Card.Root>
{:else}
	<div class="grid gap-2" data-testid="active-items">
		{#each items as item (item.id)}
			<div class="flex items-center justify-between p-3 border rounded-md bg-card">
				<div class="flex items-center gap-3">
					<button
						class="w-5 h-5 rounded border flex items-center justify-center hover:bg-muted"
						aria-label="Mark as bought"
						onclick={() => openBoughtDialog(item.id, item.name)}
					>
					</button>
					<div class="flex flex-col">
						<Label
							class="text-base font-medium cursor-pointer"
							onclick={() => openBoughtDialog(item.id, item.name)}
						>
							{item.name}
						</Label>
						<span class="text-xs text-muted-foreground">
							Added by {getPlayerDisplayName(item.addedById, storeState)}
						</span>
					</div>
				</div>
				<Button
					variant="destructive"
					size="icon"
					class="h-8 w-8"
					aria-label="Delete item"
					onclick={() => confirmDelete(item.id, 'active')}
				>
					<Trash2 class="w-4 h-4" />
				</Button>
			</div>
		{/each}
	</div>
{/if}

{#if previousItems.length > 0}
	<h2 class="text-2xl font-bold tracking-tight mt-8 mb-4">Previous Items</h2>
	<div class="grid gap-2" data-testid="previous-items">
		{#each previousItems as item (item.id)}
			<div class="flex items-center justify-between p-3 border rounded-md bg-card">
				<div class="flex flex-col">
					<Label class="text-base font-medium">{item.name}</Label>
				</div>
				<div class="flex items-center gap-2 flex-wrap sm:flex-nowrap">
					<Button
						variant="outline"
						size="sm"
						onclick={() => handleAddFromPrevious(item.id, item.name)}
					>
						<Plus class="w-4 h-4 mr-2" /> Add
					</Button>
					<Button variant="outline" size="sm" onclick={() => openDirectExpenseDialog(item.name)}>
						Expense
					</Button>
					<Button
						variant="destructive"
						size="icon"
						class="h-8 w-8 shrink-0"
						aria-label="Delete item from previous"
						onclick={() => confirmDelete(item.id, 'previous')}
					>
						<Trash2 class="w-4 h-4" />
					</Button>
				</div>
			</div>
		{/each}
	</div>
{/if}

<Dialog.Root bind:open={showBoughtDialog}>
	<Dialog.Content>
		<Dialog.Header>
			<Dialog.Title>
				{#if isDirectExpense}
					Add "{boughtItemName}" as Expense
				{:else}
					Mark "{boughtItemName}" as Bought
				{/if}
			</Dialog.Title>
			<Dialog.Description>
				How much did it cost? This will create a new shared expense.
			</Dialog.Description>
		</Dialog.Header>
		<form onsubmit={handleMarkBought} class="grid gap-4 py-4">
			<div class="grid gap-2">
				<Label for="amount">Amount</Label>
				<Input
					id="amount"
					type="number"
					step="0.01"
					min="0.01"
					bind:value={boughtAmount}
					placeholder="0.00"
					required
				/>
			</div>
			<BeneficiarySelector
				{allPlayerIds}
				{storeState}
				{userPlayerId}
				bind:selectedBeneficiaries={boughtBeneficiaries}
			/>
			<Dialog.Footer>
				<Button type="button" variant="outline" onclick={() => (showBoughtDialog = false)}>
					Cancel
				</Button>
				<Button type="submit" disabled={boughtBeneficiaries.length === 0}>
					{#if isDirectExpense}
						Add Expense
					{:else}
						Mark as Bought
					{/if}
				</Button>
			</Dialog.Footer>
		</form>
	</Dialog.Content>
</Dialog.Root>

<AlertDialog.Root bind:open={showDeleteConfirm}>
	<AlertDialog.Content>
		<AlertDialog.Header>
			<AlertDialog.Title>Delete Item?</AlertDialog.Title>
			<AlertDialog.Description>
				Are you sure you want to delete this item from the shopping list? This action cannot be
				undone.
			</AlertDialog.Description>
		</AlertDialog.Header>
		<AlertDialog.Footer>
			<AlertDialog.Cancel onclick={() => (showDeleteConfirm = false)}>Cancel</AlertDialog.Cancel>
			<AlertDialog.Action
				class="bg-destructive text-destructive-foreground hover:bg-destructive/90"
				onclick={performDelete}
			>
				Delete
			</AlertDialog.Action>
		</AlertDialog.Footer>
	</AlertDialog.Content>
</AlertDialog.Root>

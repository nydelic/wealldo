<script lang="ts">
	import { getStoreCtx } from '#lib/context/wealldo-project/storeContext.js';
	import { getPlayerDisplayName } from '$shared/store/wealldo-project/aggregators/getPlayerDisplayName';
	import { calculateSettlement } from '$shared/store/wealldo-project/aggregators/calculateSettlement';
	import * as Card from '#lib/components/ui/card/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Dialog from '#lib/components/ui/dialog/index.js';
	import * as AlertDialog from '#lib/components/ui/alert-dialog/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import { Label } from '#lib/components/ui/label/index.js';
	import getPlayerIdFromUser from '$shared/store/wealldo-project/aggregators/getPlayerIdFromUser';
	import CircleDollarSign from '@lucide/svelte/icons/circle-dollar-sign';
	import Plus from '@lucide/svelte/icons/plus';
	import ArrowLeftRight from '@lucide/svelte/icons/arrow-left-right';
	import Trash2 from '@lucide/svelte/icons/trash';
	import Pencil from '@lucide/svelte/icons/pencil';
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import { emitChoreMove } from '#lib/components/wealldo-project/chores.js';
	import BeneficiarySelector from './BeneficiarySelector.svelte';
	import type { Expense } from '$shared/store/wealldo-project/types/finances/expense';

	const storeCtx = getStoreCtx();

	let storeState = $derived(storeCtx.obfuscatedState());
	let expenses = $derived(
		(storeState.finances?.expenses || [])
			.filter((e) => !e.settlementId)
			.sort((a, b) => b.date - a.date)
	);

	let userPlayerId = $derived(getPlayerIdFromUser(storeCtx.meta().userId, storeState));
	let allPlayerIds = $derived(Object.keys(storeState.player));

	// Add Expense State
	let showAddDialog = $state(false);
	let newExpenseDesc = $state('');
	let newExpenseAmount = $state('');
	let newExpenseBeneficiaries = $state<string[]>([]);

	// Edit Expense State
	let showEditDialog = $state(false);
	let editExpenseId = $state('');
	let editExpenseDesc = $state('');
	let editExpenseAmount = $state('');
	let editExpenseBeneficiaries = $state<string[]>([]);

	// Settle Up State
	let showSettleDialog = $state(false);
	let settlementTransactions = $state<
		{ fromPlayerId: string; toPlayerId: string; amount: number }[]
	>([]);

	// Delete Expense State
	let showDeleteConfirm = $state(false);
	let expenseToDeleteId = $state<string | null>(null);

	function openAddDialog() {
		newExpenseDesc = '';
		newExpenseAmount = '';
		newExpenseBeneficiaries = [...allPlayerIds];
		showAddDialog = true;
	}

	function handleAddExpense(e: Event) {
		e.preventDefault();
		const amountCents = Math.round(parseFloat(newExpenseAmount) * 100);
		if (isNaN(amountCents) || amountCents <= 0) return;
		if (newExpenseBeneficiaries.length === 0) return;

		emitChoreMove(storeCtx, {
			id: 'add-expense',
			data: {
				description: newExpenseDesc,
				amount: amountCents,
				payeeId: userPlayerId as string,
				beneficiaryIds: newExpenseBeneficiaries
			}
		});

		showAddDialog = false;
	}

	function openEditDialog(expense: Expense) {
		editExpenseId = expense.id;
		editExpenseDesc = expense.description;
		editExpenseAmount = (expense.amount / 100).toString();
		editExpenseBeneficiaries = [...expense.beneficiaryIds];
		showEditDialog = true;
	}

	function handleUpdateExpense(e: Event) {
		e.preventDefault();
		const amountCents = Math.round(parseFloat(editExpenseAmount) * 100);
		if (isNaN(amountCents) || amountCents <= 0) return;
		if (editExpenseBeneficiaries.length === 0) return;

		emitChoreMove(storeCtx, {
			id: 'update-expense',
			data: {
				expenseId: editExpenseId,
				patch: {
					description: editExpenseDesc,
					amount: amountCents,
					beneficiaryIds: editExpenseBeneficiaries
				}
			}
		});

		showEditDialog = false;
	}

	function confirmDeleteExpense(expenseId: string) {
		expenseToDeleteId = expenseId;
		showDeleteConfirm = true;
	}

	function handleDeleteExpense() {
		if (expenseToDeleteId) {
			emitChoreMove(storeCtx, { id: 'delete-expense', data: { expenseId: expenseToDeleteId } });
			showDeleteConfirm = false;
			expenseToDeleteId = null;
		}
	}

	function handleCalculateSettlement() {
		settlementTransactions = calculateSettlement(storeState);
		showSettleDialog = true;
	}

	function handleConfirmSettle() {
		emitChoreMove(storeCtx, { id: 'settle-up', data: {} });
		showSettleDialog = false;
	}

	function formatMoney(cents: number) {
		return (cents / 100).toLocaleString(undefined, { style: 'currency', currency: 'USD' });
	}
</script>

<div class="flex justify-between items-center mb-6">
	<h1 class="text-3xl font-bold tracking-tight">Expenses</h1>
	<div class="flex gap-2">
		<Button variant="outline" onclick={handleCalculateSettlement}>
			<ArrowLeftRight class="w-4 h-4 mr-2" />
			Settle Up
		</Button>
		<Button onclick={openAddDialog}>
			<Plus class="w-4 h-4 mr-2" />
			Add Expense
		</Button>
	</div>
</div>

{#if expenses.length === 0}
	<Card.Root class="border-dashed">
		<Card.Content
			class="flex flex-col items-center justify-center p-12 text-center text-muted-foreground"
		>
			<CircleDollarSign class="w-12 h-12 mb-4 opacity-50" />
			<h3 class="text-lg font-medium text-foreground">No active expenses</h3>
			<p class="text-sm">You're all settled up! Add an expense to get started.</p>
		</Card.Content>
	</Card.Root>
{:else}
	<div class="grid gap-4">
		{#each expenses as expense (expense.id)}
			<Card.Root class="transition-shadow hover:shadow-md">
				<Card.Content class="flex flex-row items-center justify-between space-y-0">
					<div class="flex flex-col gap-1">
						<h3 class="text-lg font-semibold leading-none tracking-tight">{expense.description}</h3>
						<p class="text-sm text-muted-foreground">
							<span class="font-medium text-foreground">
								{getPlayerDisplayName(expense.payeeId, storeState)}
							</span>
							paid
							{#if expense.beneficiaryIds && expense.beneficiaryIds.length > 0 && expense.beneficiaryIds.length < allPlayerIds.length}
								for <span class="font-medium text-foreground">
									{expense.beneficiaryIds
										.map((id) => getPlayerDisplayName(id, storeState))
										.join(', ')}
								</span>
							{/if}
							on {new Date(expense.date).toLocaleDateString()}
						</p>
					</div>
					<div class="flex items-center gap-4">
						<span class="text-xl font-bold">{formatMoney(expense.amount)}</span>
						{#if expense.payeeId === userPlayerId}
							<div class="flex gap-1">
								<Button
									variant="ghost"
									size="icon"
									class="h-8 w-8 text-muted-foreground hover:text-foreground"
									aria-label="Edit expense"
									onclick={() => openEditDialog(expense)}
								>
									<Pencil class="w-4 h-4" />
								</Button>
								<Button
									variant="destructive"
									size="icon"
									class="h-8 w-8"
									aria-label="Delete expense"
									onclick={() => confirmDeleteExpense(expense.id)}
								>
									<Trash2 class="w-4 h-4" />
								</Button>
							</div>
						{/if}
					</div>
				</Card.Content>
			</Card.Root>
		{/each}
	</div>
{/if}

<Dialog.Root bind:open={showAddDialog}>
	<Dialog.Content>
		<Dialog.Header>
			<Dialog.Title>Add Expense</Dialog.Title>
			<Dialog.Description>Enter the details for this expense.</Dialog.Description>
		</Dialog.Header>
		<form onsubmit={handleAddExpense} class="grid gap-4 py-4">
			<div class="grid gap-2">
				<Label for="desc">Description</Label>
				<Input id="desc" bind:value={newExpenseDesc} placeholder="e.g. Groceries" required />
			</div>
			<div class="grid gap-2">
				<Label for="amount">Amount</Label>
				<Input
					id="amount"
					type="number"
					step="0.01"
					min="0.01"
					bind:value={newExpenseAmount}
					placeholder="0.00"
					required
				/>
			</div>
			<BeneficiarySelector
				{allPlayerIds}
				{storeState}
				{userPlayerId}
				bind:selectedBeneficiaries={newExpenseBeneficiaries}
			/>
			<Dialog.Footer>
				<Button type="button" variant="outline" onclick={() => (showAddDialog = false)}>
					Cancel
				</Button>
				<Button type="submit" disabled={newExpenseBeneficiaries.length === 0}>Add Expense</Button>
			</Dialog.Footer>
		</form>
	</Dialog.Content>
</Dialog.Root>

<Dialog.Root bind:open={showSettleDialog}>
	<Dialog.Content>
		<Dialog.Header>
			<Dialog.Title>Settle Up</Dialog.Title>
			<Dialog.Description>
				Here is the simplest way to settle all active expenses.
			</Dialog.Description>
		</Dialog.Header>
		<div class="py-4">
			{#if settlementTransactions.length === 0}
				<p class="text-center text-muted-foreground">Everyone is already settled up!</p>
			{:else}
				<div class="grid gap-3">
					{#each settlementTransactions as tx (tx.fromPlayerId + tx.toPlayerId)}
						<div class="flex items-center justify-between p-3 border rounded-md">
							<div class="flex items-center gap-2">
								<span class="font-medium">{getPlayerDisplayName(tx.fromPlayerId, storeState)}</span>
								<ArrowRight class="w-4 h-4 text-muted-foreground" />
								<span class="font-medium">{getPlayerDisplayName(tx.toPlayerId, storeState)}</span>
							</div>
							<span class="font-bold text-green-600">{formatMoney(tx.amount)}</span>
						</div>
					{/each}
				</div>
			{/if}
		</div>
		<Dialog.Footer>
			<Button type="button" variant="outline" onclick={() => (showSettleDialog = false)}>
				Cancel
			</Button>
			<Button type="button" onclick={handleConfirmSettle}>Mark as Settled</Button>
		</Dialog.Footer>
	</Dialog.Content>
</Dialog.Root>

<Dialog.Root bind:open={showEditDialog}>
	<Dialog.Content>
		<Dialog.Header>
			<Dialog.Title>Edit Expense</Dialog.Title>
			<Dialog.Description>Update the details for this expense.</Dialog.Description>
		</Dialog.Header>
		<form onsubmit={handleUpdateExpense} class="grid gap-4 py-4">
			<div class="grid gap-2">
				<Label for="edit-desc">Description</Label>
				<Input id="edit-desc" bind:value={editExpenseDesc} placeholder="e.g. Groceries" required />
			</div>
			<div class="grid gap-2">
				<Label for="edit-amount">Amount</Label>
				<Input
					id="edit-amount"
					type="number"
					step="0.01"
					min="0.01"
					bind:value={editExpenseAmount}
					placeholder="0.00"
					required
				/>
			</div>
			<BeneficiarySelector
				{allPlayerIds}
				{storeState}
				{userPlayerId}
				bind:selectedBeneficiaries={editExpenseBeneficiaries}
			/>
			<Dialog.Footer>
				<Button type="button" variant="outline" onclick={() => (showEditDialog = false)}>
					Cancel
				</Button>
				<Button type="submit" disabled={editExpenseBeneficiaries.length === 0}>Save Changes</Button>
			</Dialog.Footer>
		</form>
	</Dialog.Content>
</Dialog.Root>

<AlertDialog.Root bind:open={showDeleteConfirm}>
	<AlertDialog.Content>
		<AlertDialog.Header>
			<AlertDialog.Title>Delete Expense?</AlertDialog.Title>
			<AlertDialog.Description>
				Are you sure you want to delete this expense? This action cannot be undone.
			</AlertDialog.Description>
		</AlertDialog.Header>
		<AlertDialog.Footer>
			<AlertDialog.Cancel onclick={() => (expenseToDeleteId = null)}>Cancel</AlertDialog.Cancel>
			<AlertDialog.Action
				class="bg-destructive text-destructive-foreground hover:bg-destructive/90"
				onclick={handleDeleteExpense}
			>
				Delete
			</AlertDialog.Action>
		</AlertDialog.Footer>
	</AlertDialog.Content>
</AlertDialog.Root>

import { createMutator } from '@nufs/server';
import type { NydelicStores } from '$shared/store/nydelic-store-map';
import type { SettlementTransaction } from '$shared/store/nydelic-chores/types/finances/settlement';

export const mutAddExpense = createMutator<
	NydelicStores,
	'nydelic-chores',
	{
		expenseId: string;
		description: string;
		amount: number;
		payeeId: string;
		beneficiaryIds: string[];
		date: number;
	}
>(({ stateDraft }, { expenseId, description, amount, payeeId, beneficiaryIds, date }) => {
	if (!stateDraft.finances.expenses) stateDraft.finances.expenses = [];
	stateDraft.finances.expenses.push({
		id: expenseId,
		description,
		amount,
		payeeId,
		beneficiaryIds,
		date
	});
});

export const mutUpdateExpense = createMutator<
	NydelicStores,
	'nydelic-chores',
	{
		expenseId: string;
		patch: {
			description?: string;
			amount?: number;
			payeeId?: string;
			beneficiaryIds?: string[];
			date?: number;
		};
	}
>(({ stateDraft }, { expenseId, patch }) => {
	if (!stateDraft.finances.expenses) return;
	const expense = stateDraft.finances.expenses.find((e) => e.id === expenseId);
	if (!expense) return;

	if (patch.description !== undefined) expense.description = patch.description;
	if (patch.amount !== undefined) expense.amount = patch.amount;
	if (patch.payeeId !== undefined) expense.payeeId = patch.payeeId;
	if (patch.beneficiaryIds !== undefined) expense.beneficiaryIds = patch.beneficiaryIds;
	if (patch.date !== undefined) expense.date = patch.date;
});

export const mutDeleteExpense = createMutator<
	NydelicStores,
	'nydelic-chores',
	{ expenseId: string }
>(({ stateDraft }, { expenseId }) => {
	if (!stateDraft.finances.expenses) return;
	stateDraft.finances.expenses = stateDraft.finances.expenses.filter((e) => e.id !== expenseId);

	// Unlink shopping list items
	if (stateDraft.finances.shoppingList) {
		for (const item of stateDraft.finances.shoppingList) {
			if (item.linkedExpenseId === expenseId) {
				item.linkedExpenseId = undefined;
				item.status = 'needed'; // maybe they want it back? Yes, makes sense.
			}
		}
	}
});

export const mutAddShoppingItem = createMutator<
	NydelicStores,
	'nydelic-chores',
	{ itemId: string; name: string; addedById: string }
>(({ stateDraft }, { itemId, name, addedById }) => {
	if (!stateDraft.finances.shoppingList) stateDraft.finances.shoppingList = [];
	stateDraft.finances.shoppingList.push({
		id: itemId,
		name,
		addedById,
		status: 'needed'
	});
});

export const mutUpdateShoppingItem = createMutator<
	NydelicStores,
	'nydelic-chores',
	{
		itemId: string;
		patch: { name?: string; status?: 'needed' | 'bought'; linkedExpenseId?: string };
	}
>(({ stateDraft }, { itemId, patch }) => {
	if (!stateDraft.finances.shoppingList) return;
	const item = stateDraft.finances.shoppingList.find((i) => i.id === itemId);
	if (!item) return;

	if (patch.name !== undefined) item.name = patch.name;
	if (patch.status !== undefined) item.status = patch.status;
	if (patch.linkedExpenseId !== undefined) item.linkedExpenseId = patch.linkedExpenseId;
});

export const mutDeleteShoppingItem = createMutator<
	NydelicStores,
	'nydelic-chores',
	{ itemId: string }
>(({ stateDraft }, { itemId }) => {
	if (!stateDraft.finances.shoppingList) return;
	stateDraft.finances.shoppingList = stateDraft.finances.shoppingList.filter(
		(i) => i.id !== itemId
	);
});

export const mutSettleUp = createMutator<
	NydelicStores,
	'nydelic-chores',
	{ settlementId: string; transactions: SettlementTransaction[]; date: number }
>(({ stateDraft }, { settlementId, transactions, date }) => {
	if (!stateDraft.finances.settlements) stateDraft.finances.settlements = [];

	stateDraft.finances.settlements.push({
		id: settlementId,
		date,
		transactions
	});

	// Mark all active expenses as settled
	if (stateDraft.finances.expenses) {
		for (const expense of stateDraft.finances.expenses) {
			if (!expense.settlementId) {
				expense.settlementId = settlementId;
			}
		}
	}

	// Remove bought shopping list items to clean up
	if (stateDraft.finances.shoppingList) {
		stateDraft.finances.shoppingList = stateDraft.finances.shoppingList.filter(
			(i) => i.status !== 'bought'
		);
	}
});

export const mutAddPreviousShoppingItem = createMutator<
	NydelicStores,
	'nydelic-chores',
	{ itemId: string; name: string }
>(({ stateDraft }, { itemId, name }) => {
	if (!stateDraft.finances.previousShoppingItems) stateDraft.finances.previousShoppingItems = [];
	
	const exists = stateDraft.finances.previousShoppingItems.find(
		(i) => i.name.toLowerCase().trim() === name.toLowerCase().trim()
	);
	
	if (!exists) {
		stateDraft.finances.previousShoppingItems.push({ id: itemId, name });
	}
});

export const mutDeletePreviousShoppingItem = createMutator<
	NydelicStores,
	'nydelic-chores',
	{ itemId: string }
>(({ stateDraft }, { itemId }) => {
	if (!stateDraft.finances.previousShoppingItems) return;
	stateDraft.finances.previousShoppingItems = stateDraft.finances.previousShoppingItems.filter(
		(i) => i.id !== itemId
	);
});

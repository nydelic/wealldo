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
		playerId: string;
		historyEventId: string;
	}
>(({ stateDraft }, { expenseId, description, amount, payeeId, beneficiaryIds, date, playerId, historyEventId }) => {
	if (!stateDraft.finances.expenses) stateDraft.finances.expenses = [];
	stateDraft.finances.expenses.push({
		id: expenseId,
		description,
		amount,
		payeeId,
		beneficiaryIds,
		date
	});
	stateDraft.history.push({
		id: historyEventId,
		kind: 'expense-update',
		action: 'add-expense',
		expenseId,
		expenseName: description,
		playerId,
		timestamp: date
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
		playerId: string;
		historyEventId: string;
	}
>(({ stateDraft }, { expenseId, patch, playerId, historyEventId }) => {
	if (!stateDraft.finances.expenses) return;
	const expense = stateDraft.finances.expenses.find((e) => e.id === expenseId);
	if (!expense) return;

	if (patch.description !== undefined) expense.description = patch.description;
	if (patch.amount !== undefined) expense.amount = patch.amount;
	if (patch.payeeId !== undefined) expense.payeeId = patch.payeeId;
	if (patch.beneficiaryIds !== undefined) expense.beneficiaryIds = patch.beneficiaryIds;
	if (patch.date !== undefined) expense.date = patch.date;

	stateDraft.history.push({
		id: historyEventId,
		kind: 'expense-update',
		action: 'edit-expense',
		expenseId,
		expenseName: expense.description,
		playerId,
		timestamp: Date.now()
	});
});

export const mutDeleteExpense = createMutator<
	NydelicStores,
	'nydelic-chores',
	{ expenseId: string; playerId: string; historyEventId: string }
>(({ stateDraft }, { expenseId, playerId, historyEventId }) => {
	if (!stateDraft.finances.expenses) return;
	const expenseIndex = stateDraft.finances.expenses.findIndex((e) => e.id === expenseId);
	if (expenseIndex === -1) return;

	const expenseName = stateDraft.finances.expenses[expenseIndex].description;
	stateDraft.finances.expenses.splice(expenseIndex, 1);

	// Unlink shopping list items
	if (stateDraft.finances.shoppingList) {
		for (const item of stateDraft.finances.shoppingList) {
			if (item.linkedExpenseId === expenseId) {
				item.linkedExpenseId = undefined;
				item.status = 'needed'; // maybe they want it back? Yes, makes sense.
			}
		}
	}

	stateDraft.history.push({
		id: historyEventId,
		kind: 'expense-update',
		action: 'delete-expense',
		expenseId,
		expenseName,
		playerId,
		timestamp: Date.now()
	});
});

export const mutAddShoppingItem = createMutator<
	NydelicStores,
	'nydelic-chores',
	{ itemId: string; name: string; addedById: string; historyEventId: string }
>(({ stateDraft }, { itemId, name, addedById, historyEventId }) => {
	if (!stateDraft.finances.shoppingList) stateDraft.finances.shoppingList = [];
	stateDraft.finances.shoppingList.push({
		id: itemId,
		name,
		addedById,
		status: 'needed'
	});
	
	stateDraft.history.push({
		id: historyEventId,
		kind: 'shopping-list-update',
		action: 'add-item',
		itemId,
		itemName: name,
		playerId: addedById,
		timestamp: Date.now()
	});
});

export const mutUpdateShoppingItem = createMutator<
	NydelicStores,
	'nydelic-chores',
	{
		itemId: string;
		patch: { name?: string; status?: 'needed' | 'bought'; linkedExpenseId?: string };
		playerId?: string;
		historyEventId?: string;
	}
>(({ stateDraft }, { itemId, patch, playerId, historyEventId }) => {
	if (!stateDraft.finances.shoppingList) return;
	const item = stateDraft.finances.shoppingList.find((i) => i.id === itemId);
	if (!item) return;

	if (patch.name !== undefined) item.name = patch.name;
	if (patch.status !== undefined) item.status = patch.status;
	if (patch.linkedExpenseId !== undefined) item.linkedExpenseId = patch.linkedExpenseId;

	if (historyEventId && playerId && patch.status === 'bought') {
		stateDraft.history.push({
			id: historyEventId,
			kind: 'shopping-list-update',
			action: 'complete-item',
			itemId,
			itemName: item.name,
			playerId,
			timestamp: Date.now()
		});
	}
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
	{ settlementId: string; transactions: SettlementTransaction[]; date: number; playerId: string; historyEventId: string }
>(({ stateDraft }, { settlementId, transactions, date, playerId, historyEventId }) => {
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

	stateDraft.history.push({
		id: historyEventId,
		kind: 'settlement-update',
		action: 'create-settlement',
		settlementId,
		playerId,
		timestamp: date
	});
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

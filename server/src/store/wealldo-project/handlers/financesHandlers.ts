import { createCommandHandler } from '@nufs/server';
import { v4 as uuid } from 'uuid';
import type { WealldoStores } from '$shared/store/wealldo-store-map';
import getPlayerIdFromUser from '$shared/store/wealldo-project/aggregators/getPlayerIdFromUser';
import { isPlayerJoined } from '../validators/isPlayerJoined';
import {
	isExpenseExists,
	isShoppingItemExists,
	isShoppingItemNotBought,
	isPreviousShoppingItemExistsAndMatchesName
} from '../validators/valFinances';
import {
	mutAddExpense,
	mutUpdateExpense,
	mutDeleteExpense,
	mutAddShoppingItem,
	mutUpdateShoppingItem,
	mutDeleteShoppingItem,
	mutSettleUp,
	mutAddPreviousShoppingItem,
	mutDeletePreviousShoppingItem
} from '../mutators/mutFinances';
import { calculateSettlement } from '$shared/store/wealldo-project/aggregators/calculateSettlement';

export const handleAddExpense = createCommandHandler<
	WealldoStores,
	'wealldo-project',
	'add-expense'
>('add-expense', async ({ validateCommand, commandData, mut, meta, state }) => {
	const userPlayerId = getPlayerIdFromUser(meta.userId, state.current);
	validateCommand(isPlayerJoined(userPlayerId));

	const expenseId = uuid();
	mut(mutAddExpense, {
		expenseId,
		description: commandData.description,
		amount: commandData.amount,
		payeeId: commandData.payeeId,
		beneficiaryIds: commandData.beneficiaryIds,
		date: commandData.date || Date.now(),
		playerId: userPlayerId as string,
		historyEventId: uuid()
	});
	return { expenseId };
});

export const handleUpdateExpense = createCommandHandler<
	WealldoStores,
	'wealldo-project',
	'update-expense'
>('update-expense', async ({ validateCommand, commandData, mut, meta, state }) => {
	const userPlayerId = getPlayerIdFromUser(meta.userId, state.current);
	validateCommand(isPlayerJoined(userPlayerId));
	validateCommand(isExpenseExists(commandData.expenseId));

	mut(mutUpdateExpense, {
		expenseId: commandData.expenseId,
		patch: commandData.patch,
		playerId: userPlayerId as string,
		historyEventId: uuid()
	});
});

export const handleDeleteExpense = createCommandHandler<
	WealldoStores,
	'wealldo-project',
	'delete-expense'
>('delete-expense', async ({ validateCommand, commandData, mut, meta, state }) => {
	const userPlayerId = getPlayerIdFromUser(meta.userId, state.current);
	validateCommand(isPlayerJoined(userPlayerId));
	validateCommand(isExpenseExists(commandData.expenseId));

	mut(mutDeleteExpense, {
		expenseId: commandData.expenseId,
		playerId: userPlayerId as string,
		historyEventId: uuid()
	});
});

export const handleAddShoppingItem = createCommandHandler<
	WealldoStores,
	'wealldo-project',
	'add-shopping-item'
>('add-shopping-item', async ({ validateCommand, commandData, mut, meta, state }) => {
	const userPlayerId = getPlayerIdFromUser(meta.userId, state.current);
	validateCommand(isPlayerJoined(userPlayerId));

	if (commandData.previousItemId) {
		validateCommand(
			isPreviousShoppingItemExistsAndMatchesName(commandData.previousItemId, commandData.name)
		);
	}

	const itemId = uuid();
	mut(mutAddShoppingItem, {
		itemId,
		name: commandData.name,
		addedById: commandData.addedById,
		historyEventId: uuid()
	});

	if (commandData.previousItemId) {
		mut(mutDeletePreviousShoppingItem, { itemId: commandData.previousItemId });
	}

	return { itemId };
});

export const handleUpdateShoppingItem = createCommandHandler<
	WealldoStores,
	'wealldo-project',
	'update-shopping-item'
>('update-shopping-item', async ({ validateCommand, commandData, mut, meta, state }) => {
	const userPlayerId = getPlayerIdFromUser(meta.userId, state.current);
	validateCommand(isPlayerJoined(userPlayerId));
	validateCommand(isShoppingItemExists(commandData.itemId));

	mut(mutUpdateShoppingItem, { itemId: commandData.itemId, patch: commandData.patch });

	if (commandData.patch.status === 'bought') {
		const item = state.current.finances.shoppingList.find((i) => i.id === commandData.itemId);
		if (item) {
			mut(mutAddPreviousShoppingItem, {
				itemId: uuid(),
				name: commandData.patch.name || item.name
			});
		}
	}
});

export const handleDeleteShoppingItem = createCommandHandler<
	WealldoStores,
	'wealldo-project',
	'delete-shopping-item'
>('delete-shopping-item', async ({ validateCommand, commandData, mut, meta, state }) => {
	const userPlayerId = getPlayerIdFromUser(meta.userId, state.current);
	validateCommand(isPlayerJoined(userPlayerId));
	validateCommand(isShoppingItemExists(commandData.itemId));

	mut(mutDeleteShoppingItem, { itemId: commandData.itemId });
});

export const handleMarkShoppingItemBought = createCommandHandler<
	WealldoStores,
	'wealldo-project',
	'mark-shopping-item-bought'
>('mark-shopping-item-bought', async ({ validateCommand, commandData, mut, meta, state }) => {
	const userPlayerId = getPlayerIdFromUser(meta.userId, state.current);
	validateCommand(isPlayerJoined(userPlayerId));
	validateCommand(isShoppingItemExists(commandData.itemId));
	validateCommand(isShoppingItemNotBought(commandData.itemId));

	const item = state.current.finances.shoppingList.find((i) => i.id === commandData.itemId)!;
	const expenseId = uuid();

	// Add expense
	mut(mutAddExpense, {
		expenseId,
		description: item.name, // Link name
		amount: commandData.amount,
		payeeId: commandData.payeeId,
		beneficiaryIds: commandData.beneficiaryIds,
		date: Date.now(),
		playerId: userPlayerId as string,
		historyEventId: uuid()
	});

	// Mark bought and link
	mut(mutUpdateShoppingItem, {
		itemId: commandData.itemId,
		patch: {
			status: 'bought',
			linkedExpenseId: expenseId
		}
	});

	// Add to previous shopping items catalog
	mut(mutAddPreviousShoppingItem, {
		itemId: uuid(),
		name: item.name
	});

	return { expenseId };
});

export const handleSettleUp = createCommandHandler<WealldoStores, 'wealldo-project', 'settle-up'>(
	'settle-up',
	async ({ validateCommand, mut, meta, state }) => {
		const userPlayerId = getPlayerIdFromUser(meta.userId, state.current);
		validateCommand(isPlayerJoined(userPlayerId));

		const transactions = calculateSettlement(state.current);
		const settlementId = uuid();

		mut(mutSettleUp, {
			settlementId,
			transactions,
			date: Date.now(),
			playerId: userPlayerId as string,
			historyEventId: uuid()
		});

		return { transactions };
	}
);

export const handleDeletePreviousShoppingItem = createCommandHandler<
	WealldoStores,
	'wealldo-project',
	'delete-previous-shopping-item'
>('delete-previous-shopping-item', async ({ validateCommand, commandData, mut, meta, state }) => {
	const userPlayerId = getPlayerIdFromUser(meta.userId, state.current);
	validateCommand(isPlayerJoined(userPlayerId));

	mut(mutDeletePreviousShoppingItem, { itemId: commandData.itemId });
});

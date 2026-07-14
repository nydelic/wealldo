import { createCommandHandler } from '@nufs/server';
import { v4 as uuid } from 'uuid';
import type { NydelicStores } from '$shared/store/nydelic-store-map';
import getPlayerIdFromUser from '$shared/store/nydelic-chores/aggregators/getPlayerIdFromUser';
import { isPlayerJoined } from '../validators/isPlayerJoined';
import { isExpenseExists, isShoppingItemExists, isShoppingItemNotBought } from '../validators/valFinances';
import {
	mutAddExpense,
	mutUpdateExpense,
	mutDeleteExpense,
	mutAddShoppingItem,
	mutUpdateShoppingItem,
	mutDeleteShoppingItem,
	mutSettleUp
} from '../mutators/mutFinances';
import { calculateSettlement } from '../aggregators/calculateSettlement';

export const handleAddExpense = createCommandHandler<NydelicStores, 'nydelic-chores', 'add-expense'>(
	'add-expense',
	async ({ validateCommand, commandData, mut, meta, state }) => {
		const userPlayerId = getPlayerIdFromUser(meta.userId, state.current);
		validateCommand(isPlayerJoined(userPlayerId));

		const expenseId = uuid();
		mut(mutAddExpense, {
			expenseId,
			description: commandData.description,
			amount: commandData.amount,
			payeeId: commandData.payeeId,
			beneficiaryIds: commandData.beneficiaryIds || null,
			date: commandData.date || Date.now()
		});
		return { expenseId };
	}
);

export const handleUpdateExpense = createCommandHandler<NydelicStores, 'nydelic-chores', 'update-expense'>(
	'update-expense',
	async ({ validateCommand, commandData, mut, meta, state }) => {
		const userPlayerId = getPlayerIdFromUser(meta.userId, state.current);
		validateCommand(isPlayerJoined(userPlayerId));
		validateCommand(isExpenseExists(commandData.expenseId));

		mut(mutUpdateExpense, { expenseId: commandData.expenseId, patch: commandData.patch });
	}
);

export const handleDeleteExpense = createCommandHandler<NydelicStores, 'nydelic-chores', 'delete-expense'>(
	'delete-expense',
	async ({ validateCommand, commandData, mut, meta, state }) => {
		const userPlayerId = getPlayerIdFromUser(meta.userId, state.current);
		validateCommand(isPlayerJoined(userPlayerId));
		validateCommand(isExpenseExists(commandData.expenseId));

		mut(mutDeleteExpense, { expenseId: commandData.expenseId });
	}
);

export const handleAddShoppingItem = createCommandHandler<NydelicStores, 'nydelic-chores', 'add-shopping-item'>(
	'add-shopping-item',
	async ({ validateCommand, commandData, mut, meta, state }) => {
		const userPlayerId = getPlayerIdFromUser(meta.userId, state.current);
		validateCommand(isPlayerJoined(userPlayerId));

		const itemId = uuid();
		mut(mutAddShoppingItem, {
			itemId,
			name: commandData.name,
			addedById: commandData.addedById
		});
		return { itemId };
	}
);

export const handleUpdateShoppingItem = createCommandHandler<NydelicStores, 'nydelic-chores', 'update-shopping-item'>(
	'update-shopping-item',
	async ({ validateCommand, commandData, mut, meta, state }) => {
		const userPlayerId = getPlayerIdFromUser(meta.userId, state.current);
		validateCommand(isPlayerJoined(userPlayerId));
		validateCommand(isShoppingItemExists(commandData.itemId));

		mut(mutUpdateShoppingItem, { itemId: commandData.itemId, patch: commandData.patch });
	}
);

export const handleDeleteShoppingItem = createCommandHandler<NydelicStores, 'nydelic-chores', 'delete-shopping-item'>(
	'delete-shopping-item',
	async ({ validateCommand, commandData, mut, meta, state }) => {
		const userPlayerId = getPlayerIdFromUser(meta.userId, state.current);
		validateCommand(isPlayerJoined(userPlayerId));
		validateCommand(isShoppingItemExists(commandData.itemId));

		mut(mutDeleteShoppingItem, { itemId: commandData.itemId });
	}
);

export const handleMarkShoppingItemBought = createCommandHandler<NydelicStores, 'nydelic-chores', 'mark-shopping-item-bought'>(
	'mark-shopping-item-bought',
	async ({ validateCommand, commandData, mut, meta, state }) => {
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
			beneficiaryIds: commandData.beneficiaryIds || null,
			date: Date.now()
		});

		// Mark bought and link
		mut(mutUpdateShoppingItem, {
			itemId: commandData.itemId,
			patch: {
				status: 'bought',
				linkedExpenseId: expenseId
			}
		});

		return { expenseId };
	}
);

export const handleSettleUp = createCommandHandler<NydelicStores, 'nydelic-chores', 'settle-up'>(
	'settle-up',
	async ({ validateCommand, mut, meta, state }) => {
		const userPlayerId = getPlayerIdFromUser(meta.userId, state.current);
		validateCommand(isPlayerJoined(userPlayerId));

		const transactions = calculateSettlement(state.current);
		const settlementId = uuid();

		mut(mutSettleUp, { settlementId, transactions, date: Date.now() });

		return { transactions };
	}
);

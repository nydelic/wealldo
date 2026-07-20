import { createCommandValidator, CommandValidationError } from '@nufs/server';
import type { WealldoStores } from '$shared/store/wealldo-store-map';

export const isExpenseExists = (expenseId: string) =>
	createCommandValidator<WealldoStores, 'wealldo-project'>(({ stateDraft }) => {
		if (
			!stateDraft.finances.expenses ||
			!stateDraft.finances.expenses.find((e) => e.id === expenseId)
		) {
			throw new CommandValidationError(`Expense with id "${expenseId}" does not exist.`);
		}
	});

export const isShoppingItemExists = (itemId: string) =>
	createCommandValidator<WealldoStores, 'wealldo-project'>(({ stateDraft }) => {
		if (
			!stateDraft.finances.shoppingList ||
			!stateDraft.finances.shoppingList.find((i) => i.id === itemId)
		) {
			throw new CommandValidationError(`Shopping list item with id "${itemId}" does not exist.`);
		}
	});

export const isShoppingItemNotBought = (itemId: string) =>
	createCommandValidator<WealldoStores, 'wealldo-project'>(({ stateDraft }) => {
		const item = stateDraft.finances.shoppingList?.find((i) => i.id === itemId);
		if (item && item.status === 'bought') {
			throw new CommandValidationError(`Shopping list item with id "${itemId}" is already bought.`);
		}
	});

export const isPreviousShoppingItemExistsAndMatchesName = (itemId: string, name: string) =>
	createCommandValidator<WealldoStores, 'wealldo-project'>(({ stateDraft }) => {
		const item = stateDraft.finances.previousShoppingItems?.find((i) => i.id === itemId);
		if (!item) {
			throw new CommandValidationError(
				`Previous shopping list item with id "${itemId}" does not exist.`
			);
		}
		if (item.name.toLowerCase().trim() !== name.toLowerCase().trim()) {
			throw new CommandValidationError(
				`Previous shopping list item with id "${itemId}" does not match the name "${name}".`
			);
		}
	});

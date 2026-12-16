import type { SettlementTransaction } from './finances/settlement';
import type { Recurrence } from './recurrence';

/**
 * Mapping of command ids to their payload shapes for the `wealldo-project`
 * store. Each key describes a move and the expected `data` payload sent by the
 * client when submitting it.
 */
export interface StoreCommandMap {
	/** Create a new chore definition. */
	'create-chore': {
		data: {
			name: string;
			description: string;
			points: number;
			listId?: string | null;
			checklist: string[] | null;
		} & (
			| { kind: 'continuous' }
			| {
					kind: 'scheduled';
					recurrence: Recurrence;
					anchorDate?: number;
					schedulingStrategy: 'balanced' | 'score_only';
					assigneePool?: string[] | null;
			  }
			| {
					kind: 'scheduled';
					recurrence: Recurrence;
					anchorDate?: number;
					schedulingStrategy: 'fixed';
					assignee: string;
			  }
		);
		result: {
			choreId: string;
		};
	};
	/** Update an existing chore definition. */
	'update-chore': {
		data: {
			choreId: string;
			patch: {
				name?: string;
				description?: string;
				points?: number;
				listId?: string | null;
				checklist?: string[] | null;
			} & (
				| {
						kind: 'continuous';
				  }
				| {
						kind: 'scheduled';
						schedulingStrategy: 'balanced' | 'score_only';
						recurrence?: Recurrence;
						anchorDate?: number;
						assigneePool?: string[] | null;
				  }
				| {
						kind: 'scheduled';
						schedulingStrategy: 'fixed';
						recurrence?: Recurrence;
						anchorDate?: number;
						assignee?: string;
				  }
			);
		};
	};
	/** Delete a chore definition. */
	'delete-chore': {
		data: {
			choreId: string;
		};
	};
	/** Mark a chore as completed, awarding points to the acting player. */
	'complete-chore': {
		data: {
			choreId: string;
			/**
			 * When completing a scheduled chore assigned to someone else:
			 * - `'assignee'` (default): completed on their behalf (overdue days count toward them)
			 * - `'self'`: wrongly assigned; attribute completion & overdue days to acting player
			 */
			attribution?: 'assignee' | 'self';
		};
	};
	/** Create a new chore list. */
	'create-chore-list': {
		data: {
			name: string;
			description: string;
		};
	};
	/** Update an existing chore list. */
	'update-chore-list': {
		data: {
			listId: string;
			patch: {
				name?: string;
				description?: string;
			};
		};
	};
	/** Delete a chore list (chores in it become ungrouped). */
	'delete-chore-list': {
		data: {
			listId: string;
		};
	};

	/** Send an annoying push notification to a player for an overdue chore. */
	'annoy-player': {
		data: {
			targetPlayerId: string;
			choreId: string;
		};
	};

	/** Set or update the player's nickname. */
	'join-project': {
		data: {
			nickname: string;
		};
	};
	/** Leave the current project. */
	'leave-project': {
		data: {};
	};

	/** Reassign a chore to a new player. */
	'reassign-chore': {
		data: {
			choreId: string;
			assigneeId: string;
		};
	};

	/** Override the next due date for a scheduled chore. */
	'reschedule-chore': {
		data: {
			choreId: string;
			nextDueDate: number;
		};
	};

	/** Reset scores for all players and clear chore completion counts. */
	'reset-scores': {
		data: {};
	};

	/** Reset overdue stats for all players without affecting points or completion counts. */
	'reset-overdue-stats': {
		data: {};
	};

	/** Update a player's points, chore completion counts, and overdue stats directly. */
	'update-player-stats': {
		data: {
			playerId: string;
			patch: {
				points?: number;
				choreCompletions?: Record<string, number>;
				overdueStats?: {
					completedChores: number;
					totalOverdueDays: number;
				};
			};
		};
	};

	/** Update the household IANA timezone used for deadlines and overdue calculation. */
	'update-timezone': {
		data: {
			timezone: string;
		};
	};

	/** Force a fresh scheduling assignment on all non-fixed chores. */
	'redistribute-chores': {
		data: {};
	};

	/** Add a new corkboard pinned note. */
	'add-corkboard-note': {
		data: {
			content: string;
		};
		result: {
			noteId: string;
		};
	};
	/** Update an existing corkboard note. */
	'update-corkboard-note': {
		data: {
			noteId: string;
			patch: {
				content?: string;
			};
		};
	};
	/** Delete a corkboard note. */
	'delete-corkboard-note': {
		data: {
			noteId: string;
		};
	};
	/** Add a new external link to the corkboard. */
	'add-corkboard-link': {
		data: { title: string; url: string; color: string };
		result: { linkId: string };
	};
	/** Update an existing corkboard link. */
	'update-corkboard-link': {
		data: { linkId: string; patch: { title?: string; url?: string; color?: string } };
	};
	/** Delete a corkboard link. */
	'delete-corkboard-link': {
		data: {
			linkId: string;
		};
	};

	// --- Finances Commands ---

	/** Add a new expense. */
	'add-expense': {
		data: {
			description: string;
			amount: number;
			payeeId: string;
			beneficiaryIds: string[];
			date?: number;
		};
		result: {
			expenseId: string;
		};
	};
	/** Update an existing expense. */
	'update-expense': {
		data: {
			expenseId: string;
			patch: {
				description?: string;
				amount?: number;
				payeeId?: string;
				beneficiaryIds?: string[];
				date?: number;
			};
		};
	};
	/** Delete an expense. */
	'delete-expense': {
		data: {
			expenseId: string;
		};
	};

	/** Add a new shopping list item. */
	'add-shopping-item': {
		data: {
			name: string;
			addedById: string;
			previousItemId?: string;
		};
		result: {
			itemId: string;
		};
	};
	/** Update a shopping list item. */
	'update-shopping-item': {
		data: {
			itemId: string;
			patch: {
				name?: string;
				status?: 'needed' | 'bought';
				linkedExpenseId?: string;
			};
		};
	};
	/** Delete a shopping list item. */
	'delete-shopping-item': {
		data: {
			itemId: string;
		};
	};
	/** Mark a shopping list item as bought and generate an expense. */
	'mark-shopping-item-bought': {
		data: {
			itemId: string;
			amount: number;
			payeeId: string;
			beneficiaryIds: string[];
		};
		result: {
			expenseId: string;
		};
	};
	/** Delete an item from the previous shopping list catalog. */
	'delete-previous-shopping-item': {
		data: {
			itemId: string;
		};
	};
	/** Settle up debts and clear active expenses. */
	'settle-up': {
		data: {};
		result: {
			transactions: SettlementTransaction[];
		};
	};
}

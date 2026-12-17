import type { CommandHandlerMap } from '@nufs/server';
import { createChore } from './handlers/createChore';
import { updateChore } from './handlers/updateChore';
import { deleteChore } from './handlers/deleteChore';
import { completeChore } from './handlers/completeChore';
import { createChoreList } from './handlers/createChoreList';
import { updateChoreList } from './handlers/updateChoreList';
import { deleteChoreList } from './handlers/deleteChoreList';
import { annoyPlayer } from './handlers/annoyPlayer';
import { joinProject } from './handlers/joinProject';
import { leaveProject } from './handlers/leaveProject';
import { reassignChore } from './handlers/reassignChore';
import { rescheduleChore } from './handlers/rescheduleChore';
import { redistributeChores } from './handlers/redistributeChores';
import { resetScores } from './handlers/resetScores';
import { resetOverdueStats } from './handlers/resetOverdueStats';
import { updatePlayerStats } from './handlers/updatePlayerStats';
import { updateTimezone } from './handlers/updateTimezone';
import {
	handleAddCorkboardNote,
	handleUpdateCorkboardNote,
	handleDeleteCorkboardNote,
	handleAddCorkboardLink,
	handleUpdateCorkboardLink,
	handleDeleteCorkboardLink
} from './handlers/corkboardHandlers';
import {
	handleAddExpense,
	handleUpdateExpense,
	handleDeleteExpense,
	handleAddShoppingItem,
	handleUpdateShoppingItem,
	handleDeleteShoppingItem,
	handleMarkShoppingItemBought,
	handleSettleUp,
	handleDeletePreviousShoppingItem
} from './handlers/financesHandlers';
import type { WealldoStores } from '$shared/store/wealldo-store-map';

export const handlers: CommandHandlerMap<WealldoStores, 'wealldo-project'> = {
	'create-chore': createChore,
	'update-chore': updateChore,
	'delete-chore': deleteChore,
	'complete-chore': completeChore,
	'create-chore-list': createChoreList,
	'update-chore-list': updateChoreList,
	'delete-chore-list': deleteChoreList,
	'annoy-player': annoyPlayer,
	'join-project': joinProject,
	'leave-project': leaveProject,
	'reassign-chore': reassignChore,
	'reschedule-chore': rescheduleChore,
	'redistribute-chores': redistributeChores,
	'reset-scores': resetScores,
	'reset-overdue-stats': resetOverdueStats,
	'update-player-stats': updatePlayerStats,
	'update-timezone': updateTimezone,
	'add-corkboard-note': handleAddCorkboardNote,
	'update-corkboard-note': handleUpdateCorkboardNote,
	'delete-corkboard-note': handleDeleteCorkboardNote,
	'add-corkboard-link': handleAddCorkboardLink,
	'update-corkboard-link': handleUpdateCorkboardLink,
	'delete-corkboard-link': handleDeleteCorkboardLink,
	'add-expense': handleAddExpense,
	'update-expense': handleUpdateExpense,
	'delete-expense': handleDeleteExpense,
	'add-shopping-item': handleAddShoppingItem,
	'update-shopping-item': handleUpdateShoppingItem,
	'delete-shopping-item': handleDeleteShoppingItem,
	'mark-shopping-item-bought': handleMarkShoppingItemBought,
	'settle-up': handleSettleUp,
	'delete-previous-shopping-item': handleDeletePreviousShoppingItem
};

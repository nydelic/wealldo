import { sendNotification } from '$server/notifications/sendNotification';
import getPlayerIdFromUser from '$shared/store/nydelic-chores/aggregators/getPlayerIdFromUser';
import type { NydelicStores } from '$shared/store/nydelic-store-map';
import type { ServerHooks } from '@nufs/server';
import {
	syncChoreReminders,
	deleteChoreReminders
} from './nydelic-chores/sideEffects/syncChoreReminders';
import { db } from '$server/database/db';

export const hooks: ServerHooks<NydelicStores> = {
	'nydelic-chores': {
		after: [
			{
				blocking: true,
				handler: async ({ meta, state, command }) => {
					if (command.id === 'leave-project') {
						const userId = meta.userId;

						await db
							.deleteFrom('user_store')
							.where('user_id', '=', userId)
							.where('store_id', '=', meta.storeId)
							.execute();

						const remainingPlayers = Object.keys(state.player).length;
						if (remainingPlayers === 0) {
							await db.deleteFrom('store').where('id', '=', meta.storeId).execute();
						}
					}
				}
			},
			{
				blocking: false,
				handler: async ({ meta, state, command }) => {
					switch (command.id) {
						case 'complete-chore':
							try {
								const userPlayerId = getPlayerIdFromUser(meta.userId, state);
								const completedUserName = state.player[userPlayerId as string].displayName;

								const chore = state.choreDefinitions[command.data.choreId];

								for (const [pId, player] of Object.entries(state.player)) {
									if (pId !== userPlayerId) {
										sendNotification(
											player.user,
											'✅ Chore Completed',
											`${completedUserName} just completed "${chore.name}"!`,
											`/chores/${meta.storeId}/history`
										);
									}
								}

								await syncChoreReminders(meta.storeId, command.data.choreId, state);
							} catch (error) {
								console.error('Failed to send reminder after chore completion:', error);
							}
							break;
						case 'create-chore':
							try {
								const result = command.result;
								await syncChoreReminders(meta.storeId, result.choreId, state);
							} catch (error) {
								console.error('Failed to sync chore reminders after create:', error);
							}
							break;
						case 'update-chore':
							try {
								await syncChoreReminders(meta.storeId, command.data.choreId, state);
							} catch (error) {
								console.error('Failed to sync chore reminders after update:', error);
							}
							break;
						case 'delete-chore':
							try {
								await deleteChoreReminders(meta.storeId, command.data.choreId);
							} catch (error) {
								console.error('Failed to clear chore reminders after delete:', error);
							}
							break;
						case 'annoy-player':
							try {
								const targetPlayerId = command.data.targetPlayerId;
								const chore = state.choreDefinitions[command.data.choreId];
								const targetPlayer = state.player[targetPlayerId];
								if (targetPlayer && chore) {
									await sendNotification(
										targetPlayer.user,
										'🚨 DO YOUR CHORE!',
										`Time is up for "${chore.name}"! Do it now! 😡`,
										`/chores/${meta.storeId}`
									);
								}
							} catch (error) {
								console.error('Failed to send annoy notification:', error);
							}
							break;
						case 'add-expense':
							try {
								const userPlayerId = getPlayerIdFromUser(meta.userId, state);
								const userName = state.player[userPlayerId as string]?.displayName || 'Someone';

								for (const [pId, player] of Object.entries(state.player)) {
									if (pId !== userPlayerId) {
										sendNotification(
											player.user,
											'💸 New Expense Added',
											`${userName} added a new expense: "${command.data.description}" for ${command.data.amount / 100} €.`,
											`/finances/${meta.storeId}`
										);
									}
								}
							} catch (error) {
								console.error('Failed to send expense notification:', error);
							}
							break;
						case 'add-shopping-item':
							try {
								const userPlayerId = getPlayerIdFromUser(meta.userId, state);
								const userName = state.player[userPlayerId as string]?.displayName || 'Someone';

								for (const [pId, player] of Object.entries(state.player)) {
									if (pId !== userPlayerId) {
										sendNotification(
											player.user,
											'🛒 New Shopping List Item',
											`${userName} added "${command.data.name}" to the shopping list.`,
											`/finances/${meta.storeId}/shopping`
										);
									}
								}
							} catch (error) {
								console.error('Failed to send shopping list notification:', error);
							}
							break;
						case 'update-expense':
							try {
								const userPlayerId = getPlayerIdFromUser(meta.userId, state);
								const userName = state.player[userPlayerId as string]?.displayName || 'Someone';
								const expense = state.finances.expenses.find(
									(e) => e.id === command.data.expenseId
								);

								for (const [pId, player] of Object.entries(state.player)) {
									if (pId !== userPlayerId) {
										sendNotification(
											player.user,
											'💸 Expense Edited',
											`${userName} edited the expense${expense ? ` "${expense.description}"` : ''}.`,
											`/finances/${meta.storeId}`
										);
									}
								}
							} catch (error) {
								console.error('Failed to send expense update notification:', error);
							}
							break;
						case 'delete-expense':
							try {
								const userPlayerId = getPlayerIdFromUser(meta.userId, state);
								const userName = state.player[userPlayerId as string]?.displayName || 'Someone';

								for (const [pId, player] of Object.entries(state.player)) {
									if (pId !== userPlayerId) {
										sendNotification(
											player.user,
											'🗑️ Expense Deleted',
											`${userName} deleted an expense.`,
											`/finances/${meta.storeId}`
										);
									}
								}
							} catch (error) {
								console.error('Failed to send expense deletion notification:', error);
							}
							break;
						case 'settle-up':
							try {
								const userPlayerId = getPlayerIdFromUser(meta.userId, state);
								const userName = state.player[userPlayerId as string]?.displayName || 'Someone';

								for (const [pId, player] of Object.entries(state.player)) {
									if (pId !== userPlayerId) {
										sendNotification(
											player.user,
											'🤝 Settled Up',
											`${userName} recorded a settlement.`,
											`/finances/${meta.storeId}/settlements`
										);
									}
								}
							} catch (error) {
								console.error('Failed to send settlement notification:', error);
							}
							break;
						case 'join-project':
							try {
								const userPlayerId = getPlayerIdFromUser(meta.userId, state);
								const joinedUserName = command.data.nickname;

								for (const [pId, player] of Object.entries(state.player)) {
									if (pId !== userPlayerId) {
										sendNotification(
											player.user,
											'👋 New Roommate',
											`${joinedUserName} just joined the household!`,
											`/chores/${meta.storeId}`
										);
									}
								}
							} catch (error) {
								console.error('Failed to send join notification:', error);
							}
							break;
					}
				}
			}
		]
	}
};

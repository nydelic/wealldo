import { sendNotification } from '$server/notifications/sendNotification';
import {
	getEligiblePlayerIds,
	hasRestrictedAssigneePool
} from '$shared/store/wealldo-project/aggregators/getEligiblePlayerIds';
import getPlayerIdFromUser from '$shared/store/wealldo-project/aggregators/getPlayerIdFromUser';
import type { WealldoStores } from '$shared/store/wealldo-store-map';
import type { ServerHooks } from '@nufs/server';
import {
	syncChoreReminders,
	deleteChoreReminders
} from './wealldo-project/sideEffects/syncChoreReminders';
import { db } from '$server/database/db';

async function sendNotificationsToNonUserPlayers(
	state: WealldoStores['wealldo-project']['state'],
	userPlayerId: string,
	title: string,
	message: string,
	url: string,
	targetPlayerIds?: string[]
) {
	const allowedSet = targetPlayerIds ? new Set(targetPlayerIds) : null;
	const promises = Object.entries(state.player)
		.filter(([pId]) => pId !== userPlayerId && (!allowedSet || allowedSet.has(pId)))
		.map(([_, player]) =>
			sendNotification(player.user, title, message, url).catch((error) => {
				console.error(`Failed to send notification to ${player.user}:`, error);
			})
		);

	await Promise.all(promises);
}

export const hooks: ServerHooks<WealldoStores> = {
	'wealldo-project': {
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
							await db.deleteFrom('wealldo-project').where('id', '=', meta.storeId).execute();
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
								const targetPlayerIds =
									chore && hasRestrictedAssigneePool(state, chore) && chore.kind === 'scheduled'
										? getEligiblePlayerIds(state, chore.assigneePool)
										: undefined;

								await sendNotificationsToNonUserPlayers(
									state,
									userPlayerId as string,
									'✅ Chore Completed',
									`${completedUserName} just completed "${chore.name}"!`,
									`/chores/${meta.storeId}/history`,
									targetPlayerIds
								);
							} catch (error) {
								console.error('Failed to send completion notification:', error);
							}
							break;
						case 'create-chore':
						case 'update-chore':
							// Handled by the generic chore sync logic below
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

								await sendNotificationsToNonUserPlayers(
									state,
									userPlayerId as string,
									'💸 New Expense Added',
									`${userName} added a new expense: "${command.data.description}" for ${command.data.amount / 100} €.`,
									`/finances/${meta.storeId}`
								);
							} catch (error) {
								console.error('Failed to send expense notification:', error);
							}
							break;
						case 'add-shopping-item':
							try {
								const userPlayerId = getPlayerIdFromUser(meta.userId, state);
								const userName = state.player[userPlayerId as string]?.displayName || 'Someone';

								await sendNotificationsToNonUserPlayers(
									state,
									userPlayerId as string,
									'🛒 New Shopping List Item',
									`${userName} added "${command.data.name}" to the shopping list.`,
									`/finances/${meta.storeId}/shopping`
								);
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

								await sendNotificationsToNonUserPlayers(
									state,
									userPlayerId as string,
									'💸 Expense Edited',
									`${userName} edited the expense${expense ? ` "${expense.description}"` : ''}.`,
									`/finances/${meta.storeId}`
								);
							} catch (error) {
								console.error('Failed to send expense update notification:', error);
							}
							break;
						case 'delete-expense':
							try {
								const userPlayerId = getPlayerIdFromUser(meta.userId, state);
								const userName = state.player[userPlayerId as string]?.displayName || 'Someone';

								await sendNotificationsToNonUserPlayers(
									state,
									userPlayerId as string,
									'🗑️ Expense Deleted',
									`${userName} deleted an expense.`,
									`/finances/${meta.storeId}`
								);
							} catch (error) {
								console.error('Failed to send expense deletion notification:', error);
							}
							break;
						case 'settle-up':
							try {
								const userPlayerId = getPlayerIdFromUser(meta.userId, state);
								const userName = state.player[userPlayerId as string]?.displayName || 'Someone';

								await sendNotificationsToNonUserPlayers(
									state,
									userPlayerId as string,
									'🤝 Settled Up',
									`${userName} recorded a settlement.`,
									`/finances/${meta.storeId}/settlements`
								);
							} catch (error) {
								console.error('Failed to send settlement notification:', error);
							}
							break;
						case 'join-project':
							try {
								const userPlayerId = getPlayerIdFromUser(meta.userId, state);
								const joinedUserName = command.data.nickname;

								await sendNotificationsToNonUserPlayers(
									state,
									userPlayerId as string,
									'👋 New Roommate',
									`${joinedUserName} just joined the household!`,
									`/chores/${meta.storeId}`
								);
							} catch (error) {
								console.error('Failed to send join notification:', error);
							}
							break;
					}

					// Generic chore reminder syncing
					if (command.id === 'create-chore') {
						try {
							await syncChoreReminders(meta.storeId, command.result.choreId, state);
						} catch (error) {
							console.error(`Failed to sync chore reminders after ${command.id}:`, error);
						}
					} else if (
						command.id === 'update-chore' ||
						command.id === 'complete-chore' ||
						command.id === 'reassign-chore' ||
						command.id === 'reschedule-chore'
					) {
						try {
							await syncChoreReminders(meta.storeId, command.data.choreId, state);
						} catch (error) {
							console.error(`Failed to sync chore reminders after ${command.id}:`, error);
						}
					} else if (
						command.id === 'redistribute-chores' ||
						(command.id === 'leave-project' && Object.keys(state.player).length > 0)
					) {
						try {
							const promises = Object.values(state.choreDefinitions)
								.filter((c) => c.kind === 'scheduled')
								.map((c) => syncChoreReminders(meta.storeId, c.id, state));
							await Promise.allSettled(promises);
						} catch (error) {
							console.error(`Failed to sync chore reminders after ${command.id}:`, error);
						}
					}
				}
			}
		]
	}
};

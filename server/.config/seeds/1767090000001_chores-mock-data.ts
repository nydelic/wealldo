import type { Kysely } from 'kysely';
import type { DB } from '$shared/database/db';
import { generateStore } from '$shared/store/nydelic-chores/generators/generateStore';

const DAY_MS = 24 * 60 * 60 * 1000;

async function createStoreForUsers(
	db: Kysely<DB>,
	storeId: string,
	users: { userId: string; username: string; email: string }[]
) {
	// 1. Ensure users exist
	await db
		.insertInto('user')
		.values(
			users.map((u) => ({
				id: u.userId,
				username: u.username,
				email: u.email,
				hash: 'dummyhash'
			}))
		)
		.onConflict((oc) => oc.column('id').doNothing())
		.execute();

	// 2. Generate Store Data
	const generatedStore = generateStore(users);
	generatedStore.initial.version = 1;
	generatedStore.initial.player = {
		'player-1': {
			user: users[0].userId,
			displayName: 'Playwright 1',
			points: 0
		},
		'player-2': {
			user: users[1].userId,
			displayName: 'Playwright 2',
			points: 0
		}
	};

	// Use a fixed "now" basis so seeded due-dates are reproducible.
	const now = 1767090000000;

	const kitchenListId = 'list-kitchen';
	const bathroomListId = 'list-bathroom';

	generatedStore.initial.choreLists = {
		[kitchenListId]: {
			id: kitchenListId,
			name: 'Kitchen',
			description: 'Everything kitchen related'
		},
		[bathroomListId]: {
			id: bathroomListId,
			name: 'Bathroom',
			description: 'Bathroom upkeep'
		}
	};

	generatedStore.initial.choreDefinitions = {
		'chore-dishes': {
			id: 'chore-dishes',
			listId: kitchenListId,
			name: 'Do the dishes',
			description: 'Wash, dry and put away all dishes',
			points: 2,
			kind: 'scheduled',
			recurrence: { kind: 'daily', interval: 1 },
			anchorDate: now - 2 * DAY_MS,
			lastCompletedAt: null,
			createdBy: 'player-1',
			checklist: ['Wash', 'Dry', 'Put away'],
			assignee: 'player-1',
			completionsByAssignee: {},
			overriddenNextDueDate: null
		},
		'chore-trash': {
			id: 'chore-trash',
			listId: kitchenListId,
			name: 'Take out the trash',
			description: 'Empty bins and replace liners',
			points: 1,
			kind: 'scheduled',
			recurrence: { kind: 'weekly', interval: 1 },
			anchorDate: now - 1 * DAY_MS,
			lastCompletedAt: null,
			createdBy: 'player-1',
			checklist: null,
			assignee: 'player-2',
			completionsByAssignee: {},
			overriddenNextDueDate: null
		},
		'chore-bathroom': {
			id: 'chore-bathroom',
			listId: bathroomListId,
			name: 'Clean the bathroom',
			description: 'Scrub sink, toilet and shower',
			points: 5,
			kind: 'scheduled',
			recurrence: { kind: 'monthly', interval: 1 },
			anchorDate: now + 5 * DAY_MS,
			lastCompletedAt: null,
			createdBy: 'player-2',
			checklist: ['Scrub sink', 'Scrub toilet', 'Scrub shower'],
			assignee: 'player-2',
			completionsByAssignee: {},
			overriddenNextDueDate: null
		}
	};

	// 3. Insert Store and Associations
	await db
		.insertInto('store')
		.values({
			id: storeId,
			store_type_id: 'nydelic-chores',
			data: JSON.stringify(generatedStore)
		})
		.execute();

	await db
		.insertInto('user_store')
		.values(users.map((u) => ({ user_id: u.userId, store_id: storeId })))
		.execute();
}

/**
 * Seeds a deterministic `nydelic-chores` household so the E2E test and
 * local development have a populated board. Reuses playwright users 1 & 2
 * (created by the playwright seed).
 */
export async function seed(db: Kysely<DB>): Promise<void> {
	const user1Id = '22222222-3333-4444-8444-666666666666';
	const user2Id = '33333333-4444-5555-8444-777777777777';
	const user3Id = '55555555-6666-7777-8444-999999999999';
	const user4Id = '66666666-7777-8888-8444-000000000000';

	// Create first isolated project for user 1 and 2
	await createStoreForUsers(db, '55555555-6666-7777-8444-aaaaaaaaaaaa', [
		{ userId: user1Id, username: 'playwright_user_1', email: 'playwright_user_1@example.com' },
		{ userId: user2Id, username: 'playwright_user_2', email: 'playwright_user_2@example.com' }
	]);

	// Create second isolated project for user 3 and 4
	await createStoreForUsers(db, '55555555-6666-7777-8444-bbbbbbbbbbbb', [
		{ userId: user3Id, username: 'playwright_user_3', email: 'playwright_user_3@example.com' },
		{ userId: user4Id, username: 'playwright_user_4', email: 'playwright_user_4@example.com' }
	]);
}

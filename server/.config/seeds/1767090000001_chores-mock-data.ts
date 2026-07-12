import type { Kysely } from 'kysely';
import type { DB } from '$shared/database/db';
import { generateStore } from '$shared/store/nydelic-chores/generators/generateStore';

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Seeds a deterministic `nydelic-chores` household so the E2E test and
 * local development have a populated board. Reuses playwright users 1 & 2
 * (created by the playwright seed).
 */
export async function seed(db: Kysely<DB>): Promise<void> {
	const user1Id = '22222222-3333-4444-8444-666666666666';
	const user2Id = '33333333-4444-5555-8444-777777777777';

	const users = [{ userId: user1Id }, { userId: user2Id }];

	await db
		.insertInto('user')
		.values([
			{
				id: user1Id,
				username: 'playwright_user_1',
				email: 'playwright_user_1@example.com',
				hash: 'dummyhash'
			},
			{
				id: user2Id,
				username: 'playwright_user_2',
				email: 'playwright_user_2@example.com',
				hash: 'dummyhash'
			}
		])
		.onConflict((oc) => oc.column('id').doNothing())
		.execute();

	const generatedStore = generateStore(users);

	generatedStore.initial.player = {
		'player-1': {
			user: user1Id,
			displayName: 'Playwright 1',
			points: 0
		},
		'player-2': {
			user: user2Id,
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

	const storeId = '55555555-6666-7777-8444-aaaaaaaaaaaa';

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

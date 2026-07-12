import { expect, test as base } from '@playwright/test';
import { UserPage } from '../pages/UserPage';
import { STORAGE_STATE_U1, STORAGE_STATE_U2 } from '../../playwright.config';
import {
	createNydelicChoresStorePage,
	type StorePageNydelicChores
} from '../pages/nydelic-chores/createStorePage';

const STORE_ID = '55555555-6666-7777-8444-aaaaaaaaaaaa';

// Extend the base test with a custom fixture providing two flatmates.
const test = base.extend<{
	players: {
		player1: StorePageNydelicChores;
		player2: StorePageNydelicChores;
	};
}>({
	players: async ({ browser }, use) => {
		const [player1, player2] = await Promise.all([
			UserPage.createAndRestore(browser, STORAGE_STATE_U1).then((userPage) =>
				createNydelicChoresStorePage(userPage.page, userPage.userId!)
			),
			UserPage.createAndRestore(browser, STORAGE_STATE_U2).then((userPage) =>
				createNydelicChoresStorePage(userPage.page, userPage.userId!)
			)
		]);

		await use({ player1, player2 });
	}
});

test.beforeEach(async ({ players }) => {
	const { player1, player2 } = players;
	await Promise.all([player1.subscribe(STORE_ID), player2.subscribe(STORE_ID)]);
});

test('flatmates can manage and complete chores', async ({ players }) => {
	const { player1, player2 } = players;

	// Completing a seeded chore awards points (seed starts everyone at 0) and
	// records history. The first move also populates `latest` for assertions.
	{
		await player1.command('complete the dishes', {
			id: 'complete-chore',
			data: { choreId: 'chore-dishes' }
		});

		expect(player1.latest.result).toStrictEqual({ success: true });

		const dishes = player1.latest.storeState.choreDefinitions['chore-dishes'];
		expect(dishes.lastCompletedAt).not.toBeNull();
		expect(player1.latest.storeState.player[player1.playerId].points).toBe(2);

		const completion = player1.latest.storeState.history.at(-1);
		expect(completion?.kind).toBe('completion');
		if (completion?.kind === 'completion') {
			expect(completion.choreId).toBe('chore-dishes');
			expect(completion.playerId).toBe(player1.playerId);
			expect(completion.pointsAwarded).toBe(2);
		}
	}

	// Completing a missing chore is rejected with a validation error.
	{
		await player2.command('complete a missing chore', {
			id: 'complete-chore',
			data: { choreId: 'does-not-exist' }
		});

		expect(player2.latest.result).toStrictEqual({
			success: false,
			message: 'CommandValidationError: Chore "does-not-exist" does not exist'
		});
	}

	// Creating a chore adds it to the shared state for everyone.
	{
		const before = Object.keys(player1.latest.storeState.choreDefinitions).length;
		await player1.command('create a new chore', {
			id: 'create-chore',
			data: {
				name: 'Vacuum living room',
				description: 'Vacuum the living room rug and hardwood floor.',
				points: 3,
				kind: 'scheduled',
				recurrence: { kind: 'weekly', interval: 1 },
				checklist: null
			}
		});

		expect(player1.latest.result).toStrictEqual({ success: true });
		expect(Object.keys(player1.latest.storeState.choreDefinitions).length).toBe(before + 1);

		const created = Object.values(player1.latest.storeState.choreDefinitions).find(
			(chore) => chore.name === 'Vacuum living room'
		);
		expect(created?.points).toBe(3);
		expect(created?.createdBy).toBe(player1.playerId);
	}

	// Deleting a chore removes it.
	{
		await player1.command('delete the trash chore', {
			id: 'delete-chore',
			data: { choreId: 'chore-trash' }
		});

		expect(player1.latest.result).toStrictEqual({ success: true });
		expect(player1.latest.storeState.choreDefinitions['chore-trash']).toBeUndefined();
	}
});

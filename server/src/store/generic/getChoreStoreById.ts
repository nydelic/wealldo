import { db } from '$server/database/db';
import type { StoreState } from '$shared/store/wealldo-project/types/store-state';
import type { WealldoStores } from '$shared/store/wealldo-store-map';
import type { StoreInstance } from '@nufs/server';

interface LegacyChore {
	kind?: 'scheduled' | 'continuous';
	completionsByAssignee?: Record<string, number>;
	overriddenNextDueDate?: number | null;
	schedulingStrategy?: 'balanced' | 'score_only' | 'fixed';
}

interface LegacyHistoryEvent {
	kind?: string;
	assigneeId?: string | null;
	dueAt?: number | null;
}

interface LegacyStoreState {
	version?: number;
	choreDefinitions: Record<string, LegacyChore>;
	history?: LegacyHistoryEvent[];
	corkboardNotes?: StoreState['corkboardNotes'];
	corkboardLinks?: StoreState['corkboardLinks'];
	finances?: Partial<StoreState['finances']>;
}

async function migrateWealldoProjectStore(
	id: string,
	store: StoreInstance<WealldoStores, 'wealldo-project'>
) {
	const state: LegacyStoreState = store.initial;
	let changed = false;

	if (state.version === undefined) {
		console.log(`Migrating wealldo-project store "${id}" to version 0`);
		// Migration to version 0
		for (const choreId in state.choreDefinitions) {
			const chore = state.choreDefinitions[choreId];
			if (!chore.kind) chore.kind = 'scheduled';
			if (!chore.completionsByAssignee) chore.completionsByAssignee = {};
			if (chore.overriddenNextDueDate === undefined) chore.overriddenNextDueDate = null;
		}

		for (const event of state.history || []) {
			if (event.kind === 'completion' && event.assigneeId === undefined) {
				event.assigneeId = null;
			}
		}

		state.version = 0;
		changed = true;
	}

	if (state.version === 0) {
		console.log(`Migrating wealldo-project store "${id}" to version 1`);
		state.corkboardNotes = {};
		state.corkboardLinks = {};
		state.version = 1;
		changed = true;
	}

	if (state.version === 1) {
		console.log(`Migrating wealldo-project store "${id}" to version 2`);
		state.finances = {
			expenses: [],
			shoppingList: [],
			settlements: []
		};
		state.version = 2;
		changed = true;
	}

	if (state.version === 2) {
		console.log(`Migrating wealldo-project store "${id}" to version 3`);
		for (const choreId in state.choreDefinitions) {
			const chore = state.choreDefinitions[choreId];
			if (chore.kind === 'scheduled' && !chore.schedulingStrategy) {
				chore.schedulingStrategy = 'balanced';
			}
		}
		state.version = 3;
		changed = true;
	}

	if (state.version === 3) {
		console.log(`Migrating wealldo-project store "${id}" to version 4`);
		for (const event of state.history || []) {
			if (event.kind === 'completion' && event.dueAt === undefined) {
				event.dueAt = null;
			}
		}
		state.version = 4;
		changed = true;
	}

	if (changed) {
		// Write migrated data back to db
		await db
			.updateTable('wealldo-project')
			.set({ data: JSON.stringify(store) })
			.where('id', '=', id)
			.execute();
	}
}

/**
 * Load a `StoreInstance` from db by id. Throws if the store does not exist.
 *
 * @param id - Store id/key to load from db
 */
export async function getChoreStoreById(
	id: string
): Promise<StoreInstance<WealldoStores, 'wealldo-project'>> {
	const row = await db
		.selectFrom('wealldo-project')
		.select('data')
		.where('id', '=', id)
		.executeTakeFirst();
	if (!row || !row.data) {
		throw new Error(`Store "${id}" not found`);
	}

	// TODO: schema validation?
	if (typeof row.data !== 'object') {
		throw new Error(`Store "${id}" has invalid data`);
	}

	const store = row.data as unknown as StoreInstance<WealldoStores, 'wealldo-project'>;

	await migrateWealldoProjectStore(id, store);

	return store;
}

import type { Kysely } from 'kysely';

export async function up(db: Kysely<any>): Promise<void> {
	// 1. Delete all existing subscriptions to avoid constraint violations
	await db.deleteFrom('user_push_subscription').execute();

	// 2. Add session_id column referencing refresh_token
	await db.schema
		.alterTable('user_push_subscription')
		.addColumn('session_id', 'uuid', (col) =>
			col.references('refresh_token.id').onDelete('cascade').notNull()
		)
		.execute();
}

export async function down(db: Kysely<any>): Promise<void> {
	await db.schema.alterTable('user_push_subscription').dropColumn('session_id').execute();
}

import { type Kysely } from 'kysely';

export async function up(db: Kysely<any>): Promise<void> {
	await db.schema
		.alterTable('chore_reminder')
		.dropColumn('sent_at')
		.execute();
}

export async function down(db: Kysely<any>): Promise<void> {
	await db.schema
		.alterTable('chore_reminder')
		.addColumn('sent_at', 'timestamp')
		.execute();
}

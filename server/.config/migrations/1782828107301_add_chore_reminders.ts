import { sql, type Kysely } from 'kysely';

export async function up(db: Kysely<any>): Promise<void> {
	await db.schema
		.createTable('chore_reminder')
		.addColumn('id', 'uuid', (col) => col.defaultTo(sql`gen_random_uuid()`).primaryKey())
		.addColumn('store_id', 'uuid', (col) =>
			col.references('wealldo-project.id').onDelete('cascade').notNull()
		)
		.addColumn('chore_id', 'text', (col) => col.notNull())
		.addColumn('user_id', 'uuid', (col) => col.references('user.id').onDelete('cascade').notNull())
		.addColumn('message', 'text', (col) => col.notNull())
		.addColumn('trigger_at', 'timestamp', (col) => col.notNull())
		.addColumn('sent_at', 'timestamp')
		.addColumn('created_at', 'timestamp', (col) => col.defaultTo(sql`now()`).notNull())
		.execute();

	await db.schema
		.createIndex('chore_reminder_trigger_at_idx')
		.on('chore_reminder')
		.column('trigger_at')
		.execute();
}

export async function down(db: Kysely<any>): Promise<void> {
	await db.schema.dropTable('chore_reminder').execute();
}

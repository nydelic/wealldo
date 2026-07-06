import { sql, type Kysely } from 'kysely';

// `any` is required here since migrations should be frozen in time. alternatively, keep a "snapshot" db interface.
export async function up(db: Kysely<any>): Promise<void> {
	await db.schema
		.createTable('user_push_subscription')
		.addColumn('id', 'uuid', (col) => col.defaultTo(sql`gen_random_uuid()`).primaryKey())
		.addColumn('user_id', 'uuid', (col) => col.references('user.id').onDelete('cascade').notNull())
		// Storing the subscription string payload
		.addColumn('subscription_json', 'text', (col) => col.notNull())
		.addColumn('created_at', 'timestamp', (col) => col.defaultTo(sql`now()`).notNull())
		// Optional: Avoid duplicate entries for the exact same device configuration
		.addUniqueConstraint('user_subscription_unique', ['user_id', 'subscription_json'])
		.execute();

	await db.schema
		.createIndex('user_push_subscription_user_id_idx')
		.on('user_push_subscription')
		.column('user_id')
		.execute();
}

// `any` is required here since migrations should be frozen in time. alternatively, keep a "snapshot" db interface.
export async function down(db: Kysely<any>): Promise<void> {
	await db.schema.dropTable('user_push_subscription').execute();
}

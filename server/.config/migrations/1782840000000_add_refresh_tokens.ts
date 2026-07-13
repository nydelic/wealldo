import { sql, type Kysely } from 'kysely';

export async function up(db: Kysely<any>): Promise<void> {
	await db.schema
		.createTable('refresh_token')
		.addColumn('id', 'uuid', (col) => col.defaultTo(sql`gen_random_uuid()`).primaryKey())
		.addColumn('user_id', 'uuid', (col) => col.references('user.id').onDelete('cascade').notNull())
		.addColumn('token_hash', 'varchar', (col) => col.notNull().unique())
		.addColumn('device_info', 'varchar')
		.addColumn('expires_at', 'timestamp', (col) => col.notNull())
		.addColumn('created_at', 'timestamp', (col) => col.defaultTo(sql`now()`).notNull())
		.execute();
}

export async function down(db: Kysely<any>): Promise<void> {
	await db.schema.dropTable('refresh_token').execute();
}

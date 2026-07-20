import type { Kysely } from 'kysely';

// `any` is required here since migrations should be frozen in time. alternatively, keep a "snapshot" db interface.
export async function up(db: Kysely<any>): Promise<void> {
	await db.schema
		.createTable('user_store')
		.addColumn('user_id', 'uuid', (col) => col.notNull())
		.addColumn('store_id', 'uuid', (col) => col.notNull())
		.addForeignKeyConstraint('user_store_user_fkey', ['user_id'], 'user', ['id'])
		.addForeignKeyConstraint('user_store_store_fkey', ['store_id'], 'wealldo-project', ['id'])
		.addPrimaryKeyConstraint('user_store_pkey', ['user_id', 'store_id'])
		.execute();
}

// `any` is required here since migrations should be frozen in time. alternatively, keep a "snapshot" db interface.
export async function down(db: Kysely<any>): Promise<void> {
	await db.schema.dropTable('user_store').execute();
}

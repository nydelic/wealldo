import { sql, type Kysely } from 'kysely';

// `any` is required here since migrations should be frozen in time. alternatively, keep a "snapshot" db interface.
export async function up(db: Kysely<any>): Promise<void> {
	await db.schema.createType('store_type_id').asEnum(['wealldo-project']).execute();
	await db.schema
		.alterTable('store')
		.addColumn('store_type_id', sql`store_type_id`, (col) => col.notNull())
		.execute();
}

// `any` is required here since migrations should be frozen in time. alternatively, keep a "snapshot" db interface.
export async function down(db: Kysely<any>): Promise<void> {
	await db.schema.alterTable('store').dropColumn('store_type_id').execute();
	await db.schema.dropType('store_type_id').execute();
}

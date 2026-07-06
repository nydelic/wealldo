import { sql, type Kysely } from 'kysely';

export async function up(db: Kysely<any>): Promise<void> {
	await db.schema
		.alterTable('store')
		.addColumn('name', 'varchar(255)', (col) => col.notNull().defaultTo('My Project'))
		.execute();
}

export async function down(db: Kysely<any>): Promise<void> {
	await db.schema.alterTable('store').dropColumn('name').execute();
}

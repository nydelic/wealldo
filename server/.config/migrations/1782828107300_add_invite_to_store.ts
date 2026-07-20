import type { Kysely } from 'kysely';

export async function up(db: Kysely<any>): Promise<void> {
	await db.schema
		.alterTable('wealldo-project')
		.addColumn('invite_token', 'varchar(255)')
		.addColumn('invite_expires_at', 'bigint')
		.execute();
}

export async function down(db: Kysely<any>): Promise<void> {
	await db.schema
		.alterTable('wealldo-project')
		.dropColumn('invite_token')
		.dropColumn('invite_expires_at')
		.execute();
}

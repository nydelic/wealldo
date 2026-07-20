import { sql, type Kysely } from 'kysely';

export async function up(db: Kysely<any>): Promise<void> {
	// 1. Create the new table
	await db.schema
		.createTable('wealldo-project')
		.addColumn('id', 'uuid', (col) => col.defaultTo(sql`gen_random_uuid()`).primaryKey())
		.addColumn('data', 'jsonb', (col) => col.notNull())
		.addColumn('created_at', 'timestamp', (col) => col.defaultTo(sql`now()`).notNull())
		.addColumn('name', 'varchar(255)', (col) => col.notNull().defaultTo('My Project'))
		.addColumn('invite_token', 'varchar(255)')
		.addColumn('invite_expires_at', 'bigint')
		.execute();

	// 2. Copy the data from the old 'store' table
	await sql`
		INSERT INTO "wealldo-project" (id, data, created_at, name, invite_token, invite_expires_at)
		SELECT id, data, created_at, name, invite_token, invite_expires_at FROM store;
	`.execute(db);

	// 3. Drop foreign keys that reference 'store'
	await db.schema.alterTable('user_store').dropConstraint('user_store_store_fkey').execute();
	
	// Check if chore_reminder exists and drop its foreign key (added in 1782828107301_add_chore_reminders.ts)
	await db.schema.alterTable('chore_reminder').dropConstraint('chore_reminder_store_id_fkey').execute();

	// 4. Drop the old table and enum
	await db.schema.dropTable('store').execute();
	await sql`DROP TYPE store_type_id`.execute(db);

	// 5. Add foreign keys back, pointing to 'wealldo-project'
	await db.schema
		.alterTable('user_store')
		.addForeignKeyConstraint('user_store_store_fkey', ['store_id'], 'wealldo-project', ['id'])
		.execute();
		
	await db.schema
		.alterTable('chore_reminder')
		.addForeignKeyConstraint('chore_reminder_store_id_fkey', ['store_id'], 'wealldo-project', ['id'])
		.execute();
}

export async function down(db: Kysely<any>): Promise<void> {
	// 1. Recreate the enum and old table
	await db.schema.createType('store_type_id').asEnum(['nydelic-chores']).execute();
	
	await db.schema
		.createTable('store')
		.addColumn('id', 'uuid', (col) => col.defaultTo(sql`gen_random_uuid()`).primaryKey())
		.addColumn('data', 'jsonb', (col) => col.notNull())
		.addColumn('created_at', 'timestamp', (col) => col.defaultTo(sql`now()`).notNull())
		.addColumn('name', 'varchar(255)', (col) => col.notNull().defaultTo('My Project'))
		.addColumn('invite_token', 'varchar(255)')
		.addColumn('invite_expires_at', 'bigint')
		.addColumn('store_type_id', sql`store_type_id`, (col) => col.notNull())
		.execute();

	// 2. Copy data back
	await sql`
		INSERT INTO store (id, data, created_at, name, invite_token, invite_expires_at, store_type_id)
		SELECT id, data, created_at, name, invite_token, invite_expires_at, 'nydelic-chores' FROM "wealldo-project";
	`.execute(db);

	// 3. Drop foreign keys that reference 'wealldo-project'
	await db.schema.alterTable('user_store').dropConstraint('user_store_store_fkey').execute();
	await db.schema.alterTable('chore_reminder').dropConstraint('chore_reminder_store_id_fkey').execute();

	// 4. Drop new table
	await db.schema.dropTable('wealldo-project').execute();

	// 5. Add foreign keys back to 'store'
	await db.schema
		.alterTable('user_store')
		.addForeignKeyConstraint('user_store_store_fkey', ['store_id'], 'store', ['id'])
		.execute();
		
	await db.schema
		.alterTable('chore_reminder')
		.addForeignKeyConstraint('chore_reminder_store_id_fkey', ['store_id'], 'store', ['id'])
		.execute();
}

import { sql } from 'drizzle-orm';
import { index, integer, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core';

// Dates are ISO-8601 text: 'YYYY-MM-DD' for calendar dates, full timestamps for created/modified.
// Timestamps imported from SQL Server are kept exactly as recorded (no time zone);
// new ones are written as UTC with a trailing 'Z'.
// Ids imported from SQL Server are kept, so photo file names ({id}.jpg) still match.

export const users = sqliteTable(
	'users',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		email: text('email').notNull(),
		displayName: text('display_name').notNull(),
		passwordHash: text('password_hash'),
		isDisabled: integer('is_disabled', { mode: 'boolean' }).notNull().default(false),
		createdAt: text('created_at').notNull()
	},
	(t) => [uniqueIndex('users_email_unique').on(sql`lower(${t.email})`)]
);

export const plants = sqliteTable(
	'plants',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		userId: integer('user_id')
			.notNull()
			.references(() => users.id),
		plantName: text('plant_name').notNull(),
		genusId: integer('genus_id').notNull(),
		photo: text('photo'),
		origin: text('origin'),
		sepals: text('sepals'),
		reverse: text('reverse'),
		nectaries: text('nectaries'),
		other: text('other'),
		formId: integer('form_id').notNull().default(0),
		formNote: text('form_note'),
		foliage: text('foliage'),
		notes: text('notes'),
		acquiredFrom: text('acquired_from'),
		acquiredDate: text('acquired_date').notNull(),
		plantStatusId: integer('plant_status_id').notNull(),
		isDeleted: integer('is_deleted', { mode: 'boolean' }).notNull().default(false),
		createdAt: text('created_at').notNull(),
		modifiedAt: text('modified_at').notNull()
	},
	(t) => [
		index('plants_user_genus_idx').on(t.userId, t.genusId),
		index('plants_user_name_idx').on(t.userId, t.plantName)
	]
);

export const crosses = sqliteTable(
	'crosses',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		seedPlantId: integer('seed_plant_id')
			.notNull()
			.references(() => plants.id),
		pollenPlantId: integer('pollen_plant_id')
			.notNull()
			.references(() => plants.id),
		crossNumberYear: integer('cross_number_year').notNull(),
		crossNumber: integer('cross_number').notNull(),
		crossDate: text('cross_date').notNull(),
		threadColor: text('thread_color'),
		crossNotes: text('cross_notes'),
		outcomeNotes: text('outcome_notes'),
		isFailed: integer('is_failed', { mode: 'boolean' }).notNull().default(false),
		isDeleted: integer('is_deleted', { mode: 'boolean' }).notNull().default(false),
		createdAt: text('created_at').notNull(),
		modifiedAt: text('modified_at').notNull()
	},
	(t) => [
		index('crosses_seed_idx').on(t.seedPlantId),
		index('crosses_pollen_idx').on(t.pollenPlantId),
		index('crosses_year_number_idx').on(t.crossNumberYear, t.crossNumber)
	]
);

export const plantPictures = sqliteTable(
	'plant_pictures',
	{
		// AUTOINCREMENT so a picture id (and its file name) is never reused.
		id: integer('id').primaryKey({ autoIncrement: true }),
		plantId: integer('plant_id')
			.notNull()
			.references(() => plants.id),
		isDeleted: integer('is_deleted', { mode: 'boolean' }).notNull().default(false),
		// Set once the photo files have been copied to the Tigris backup bucket (Phase 5).
		backedUpAt: text('backed_up_at')
	},
	(t) => [index('plant_pictures_plant_idx').on(t.plantId)]
);

// ---- Auth (Phase 2). Times are Unix epoch milliseconds. ----

export const sessions = sqliteTable(
	'sessions',
	{
		/** SHA-256 (hex) of the token in the session cookie; the token itself is never stored. */
		id: text('id').primaryKey(),
		userId: integer('user_id')
			.notNull()
			.references(() => users.id),
		expiresAt: integer('expires_at').notNull()
	},
	(t) => [index('sessions_user_idx').on(t.userId)]
);

export const passwordResets = sqliteTable(
	'password_resets',
	{
		/** SHA-256 (hex) of the token in the emailed link. */
		tokenHash: text('token_hash').primaryKey(),
		userId: integer('user_id')
			.notNull()
			.references(() => users.id),
		expiresAt: integer('expires_at').notNull(),
		usedAt: integer('used_at')
	},
	(t) => [index('password_resets_user_idx').on(t.userId)]
);

/** Recent login failures and reset requests, for lockout and rate limiting. */
export const authAttempts = sqliteTable(
	'auth_attempts',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		kind: text('kind', { enum: ['login', 'reset'] }).notNull(),
		/** Lower-cased email address the attempt was for. */
		email: text('email').notNull(),
		attemptedAt: integer('attempted_at').notNull()
	},
	(t) => [index('auth_attempts_lookup_idx').on(t.kind, t.email, t.attemptedAt)]
);

export type User = typeof users.$inferSelect;
export type Plant = typeof plants.$inferSelect;
export type NewPlant = typeof plants.$inferInsert;
export type Cross = typeof crosses.$inferSelect;
export type NewCross = typeof crosses.$inferInsert;
export type PlantPicture = typeof plantPictures.$inferSelect;

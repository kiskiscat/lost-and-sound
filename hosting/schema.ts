import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';
export const room = sqliteTable('Room', {
  id: text('id').notNull().primaryKey(),
  key: text('key').notNull().unique(),
  puzzle: integer('puzzle').notNull(),
  guess: integer('guess'),
});

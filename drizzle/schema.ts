import {
  pgTable,
  uuid,
  text,
  timestamp,
  boolean,
  json,
  integer
} from 'drizzle-orm/pg-core';

export const task = pgTable('Task', {
  id: uuid('id').primaryKey().defaultRandom(),
  content: text('content').notNull(),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  completed: boolean('completed').notNull().default(false)
});

export const job = pgTable('Job', {
  id: uuid('id').primaryKey().defaultRandom(),
  clerkId: text('clerkId').notNull(),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt')
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
  position: text('position').notNull(),
  company: text('company').notNull(),
  location: text('location').notNull(),
  status: text('status').notNull(),
  mode: text('mode').notNull()
});

export const tour = pgTable('Tour', {
  id: uuid('id').primaryKey().defaultRandom(),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt')
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
  city: text('city').notNull(),
  country: text('country').notNull(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  image: text('image'),
  stops: json('stops').notNull()
});

export const token = pgTable('Token', {
  clerkId: text('clerkId').primaryKey(),
  tokens: integer('tokens').notNull().default(1000)
});

export type Task = typeof task.$inferSelect;
export type NewTask = typeof task.$inferInsert;

export type Job = typeof job.$inferSelect;
export type NewJob = typeof job.$inferInsert;

export type Tour = typeof tour.$inferSelect;
export type NewTour = typeof tour.$inferInsert;

export type Token = typeof token.$inferSelect;
export type NewToken = typeof token.$inferInsert;

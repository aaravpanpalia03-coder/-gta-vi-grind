import {
  pgTable,
  text,
  timestamp,
  integer,
  boolean,
  serial,
  varchar,
  real,
} from "drizzle-orm/pg-core";

// ─── App User (no auth, auto-created) ───
export const users = pgTable("app_users", {
  id: text("id").primaryKey(),
  name: text("name").default("Player").notNull(),
  createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
});

// ─── Save Profiles (multiple per user) ───
export const saveProfiles = pgTable("save_profiles", {
  id: serial("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 100 }).notNull(),
  isActive: boolean("is_active").default(false).notNull(),
  createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
});

// ─── Transactions ───
export const transactions = pgTable("transactions", {
  id: serial("id").primaryKey(),
  profileId: integer("profile_id")
    .notNull()
    .references(() => saveProfiles.id, { onDelete: "cascade" }),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  amount: real("amount").notNull(),
  type: varchar("type", { length: 20 }).notNull(),
  note: text("note"),
  createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
});

// ─── User Preferences ───
export const userPreferences = pgTable("user_preferences", {
  id: serial("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .unique()
    .references(() => users.id, { onDelete: "cascade" }),
  dailySavingsTarget: real("daily_savings_target").default(100).notNull(),
  totalTarget: real("total_target").default(7499).notNull(),
  reminderEnabled: boolean("reminder_enabled").default(true).notNull(),
  reminderTime: varchar("reminder_time", { length: 5 }).default("09:00").notNull(),
});

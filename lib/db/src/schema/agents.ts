import { pgTable, text, serial, integer, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const agentsTable = pgTable("agents", {
  id: serial("id").primaryKey(),
  codename: text("codename").notNull().unique(),
  points: integer("points").notNull().default(0),
  streak: integer("streak").notNull().default(0),
  level: text("level").notNull().default("Rookie"),
  todayCompleted: boolean("today_completed").notNull().default(false),
  lastCompletedDate: text("last_completed_date"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertAgentSchema = createInsertSchema(agentsTable).omit({ id: true, createdAt: true });
export type InsertAgent = z.infer<typeof insertAgentSchema>;
export type Agent = typeof agentsTable.$inferSelect;

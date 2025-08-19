import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const gameStats = pgTable("game_stats", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: text("user_id").notNull().unique(),
  gamesPlayed: integer("games_played").notNull().default(0),
  gamesWon: integer("games_won").notNull().default(0),
  currentStreak: integer("current_streak").notNull().default(0),
  maxStreak: integer("max_streak").notNull().default(0),
  guessDistribution: text("guess_distribution").notNull().default("{}"), // JSON string
  lastPlayedDate: text("last_played_date"), // ISO date string
});

export const dailyWords = pgTable("daily_words", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  date: text("date").notNull().unique(), // YYYY-MM-DD format
  word5: text("word_5").notNull(),
  word6: text("word_6").notNull(),
  word7: text("word_7").notNull(),
});

export const gameSession = pgTable("game_session", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: text("user_id").notNull(),
  wordLength: integer("word_length").notNull(),
  targetWord: text("target_word").notNull(),
  gameType: text("game_type").notNull(), // "unlimited" | "daily"
  attempts: text("attempts").notNull().default("[]"), // JSON array of guess objects
  status: text("status").notNull().default("playing"), // "playing" | "won" | "lost"
  startTime: timestamp("start_time").notNull().defaultNow(),
  endTime: timestamp("end_time"),
  hintsUsed: integer("hints_used").notNull().default(0),
  usedHintPositions: text("used_hint_positions").notNull().default("[]"), // JSON array of hint positions already used
});

export const insertGameStatsSchema = createInsertSchema(gameStats).omit({
  id: true,
});

export const insertDailyWordsSchema = createInsertSchema(dailyWords).omit({
  id: true,
});

export const insertGameSessionSchema = createInsertSchema(gameSession).omit({
  id: true,
  startTime: true,
});

export type InsertGameStats = z.infer<typeof insertGameStatsSchema>;
export type GameStats = typeof gameStats.$inferSelect;

export type InsertDailyWords = z.infer<typeof insertDailyWordsSchema>;
export type DailyWords = typeof dailyWords.$inferSelect;

export type InsertGameSession = z.infer<typeof insertGameSessionSchema>;
export type GameSession = typeof gameSession.$inferSelect;

// Game-specific types
export interface GuessResult {
  letter: string;
  status: 'correct' | 'present' | 'absent';
}

export interface GameAttempt {
  guess: string;
  results: GuessResult[];
  timestamp: number;
}

export interface GameState {
  currentAttempt: number;
  maxAttempts: number;
  currentGuess: string;
  attempts: GameAttempt[];
  gameStatus: 'playing' | 'won' | 'lost';
  targetWord: string;
  wordLength: number;
  gameType: 'unlimited' | 'daily';
  startTime: number;
  hintsUsed: number;
  hintsRemaining: number;
}

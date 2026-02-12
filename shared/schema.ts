
import { pgTable, text, serial, integer, jsonb, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// === TABLE DEFINITIONS ===

export const quizzes = pgTable("quizzes", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const questions = pgTable("questions", {
  id: serial("id").primaryKey(),
  quizId: integer("quiz_id").notNull(),
  text: text("text").notNull(),
  options: jsonb("options").$type<string[]>().notNull(), // Array of strings
  correctOption: integer("correct_option").notNull(), // Index of correct option
});

export const attempts = pgTable("attempts", {
  id: serial("id").primaryKey(),
  quizId: integer("quiz_id").notNull(),
  studentName: text("student_name").notNull(),
  score: integer("score").notNull(),
  totalQuestions: integer("total_questions").notNull(),
  answers: jsonb("answers").$type<Record<number, number>>().notNull(), // Map of questionId -> selectedOptionIndex
  completedAt: timestamp("completed_at").defaultNow(),
});

// === RELATIONS ===

export const questionsRelations = relations(questions, ({ one }) => ({
  quiz: one(quizzes, {
    fields: [questions.quizId],
    references: [quizzes.id],
  }),
}));

export const quizzesRelations = relations(quizzes, ({ many }) => ({
  questions: many(questions),
  attempts: many(attempts),
}));

export const attemptsRelations = relations(attempts, ({ one }) => ({
  quiz: one(quizzes, {
    fields: [attempts.quizId],
    references: [quizzes.id],
  }),
}));

// === BASE SCHEMAS ===

export const insertQuizSchema = createInsertSchema(quizzes).omit({ id: true, createdAt: true });
export const insertQuestionSchema = createInsertSchema(questions).omit({ id: true });
export const insertAttemptSchema = createInsertSchema(attempts).omit({ id: true, completedAt: true });

// === EXPLICIT API CONTRACT TYPES ===

export type Quiz = typeof quizzes.$inferSelect;
export type Question = typeof questions.$inferSelect;
export type Attempt = typeof attempts.$inferSelect;

export type InsertQuiz = z.infer<typeof insertQuizSchema>;
export type InsertQuestion = z.infer<typeof insertQuestionSchema>;
export type InsertAttempt = z.infer<typeof insertAttemptSchema>;

// Request types
export type CreateQuizRequest = InsertQuiz;
export type CreateQuestionRequest = InsertQuestion;
export type SubmitAttemptRequest = {
  studentName: string;
  quizId: number;
  answers: Record<number, number>; // questionId -> selectedOptionIndex
};

// Response types
export type QuizListResponse = Quiz[];
export type QuizWithQuestionsResponse = Quiz & { questions: Omit<Question, 'correctOption'>[] }; // Don't send correct answers to client!
export type AttemptResponse = Attempt;

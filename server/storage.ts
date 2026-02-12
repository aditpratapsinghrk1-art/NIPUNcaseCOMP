
import { db } from "./db";
import {
  quizzes,
  questions,
  attempts,
  type Quiz,
  type InsertQuiz,
  type Question,
  type InsertQuestion,
  type Attempt,
  type InsertAttempt,
  type QuizWithQuestionsResponse,
  type SubmitAttemptRequest
} from "@shared/schema";
import { eq } from "drizzle-orm";

export interface IStorage {
  // Quizzes
  getQuizzes(): Promise<Quiz[]>;
  getQuiz(id: number): Promise<QuizWithQuestionsResponse | undefined>;
  createQuiz(quiz: InsertQuiz): Promise<Quiz>;
  
  // Questions
  createQuestion(question: InsertQuestion): Promise<Question>;
  getQuestionsForQuiz(quizId: number): Promise<Question[]>; // Internal use for grading
  
  // Attempts
  createAttempt(attempt: InsertAttempt): Promise<Attempt>;
}

export class DatabaseStorage implements IStorage {
  async getQuizzes(): Promise<Quiz[]> {
    return await db.select().from(quizzes);
  }

  async getQuiz(id: number): Promise<QuizWithQuestionsResponse | undefined> {
    const quiz = await db.select().from(quizzes).where(eq(quizzes.id, id)).then(res => res[0]);
    if (!quiz) return undefined;

    const quizQuestions = await db.select().from(questions).where(eq(questions.quizId, id));
    
    // Omit correctOption for the client response
    const safeQuestions = quizQuestions.map(({ correctOption, ...q }) => q);

    return { ...quiz, questions: safeQuestions };
  }

  async createQuiz(quiz: InsertQuiz): Promise<Quiz> {
    const [newQuiz] = await db.insert(quizzes).values(quiz).returning();
    return newQuiz;
  }

  async createQuestion(question: InsertQuestion): Promise<Question> {
    const [newQuestion] = await db.insert(questions).values(question).returning();
    return newQuestion;
  }
  
  async getQuestionsForQuiz(quizId: number): Promise<Question[]> {
     return await db.select().from(questions).where(eq(questions.quizId, quizId));
  }

  async createAttempt(attempt: InsertAttempt): Promise<Attempt> {
    const [newAttempt] = await db.insert(attempts).values(attempt).returning();
    return newAttempt;
  }
}

export const storage = new DatabaseStorage();

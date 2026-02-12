
import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // === QUIZZES ===
  
  app.get(api.quizzes.list.path, async (req, res) => {
    const quizzes = await storage.getQuizzes();
    res.json(quizzes);
  });

  app.get(api.quizzes.get.path, async (req, res) => {
    const quiz = await storage.getQuiz(Number(req.params.id));
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }
    res.json(quiz);
  });

  app.post(api.quizzes.create.path, async (req, res) => {
    try {
      const input = api.quizzes.create.input.parse(req.body);
      const quiz = await storage.createQuiz(input);
      res.status(201).json(quiz);
    } catch (err) {
       if (err instanceof z.ZodError) {
          return res.status(400).json({ message: err.errors[0].message });
       }
       throw err;
    }
  });

  // === QUESTIONS ===

  app.post(api.questions.create.path, async (req, res) => {
     try {
      const input = api.questions.create.input.parse(req.body);
      const question = await storage.createQuestion(input);
      res.status(201).json(question);
    } catch (err) {
       if (err instanceof z.ZodError) {
          return res.status(400).json({ message: err.errors[0].message });
       }
       throw err;
    }
  });

  // === ATTEMPTS (GRADING LOGIC) ===

  app.post(api.attempts.submit.path, async (req, res) => {
    try {
      const input = api.attempts.submit.input.parse(req.body);
      
      // Fetch actual questions to grade the answers
      const actualQuestions = await storage.getQuestionsForQuiz(input.quizId);
      
      if (actualQuestions.length === 0) {
          return res.status(404).json({ message: "Quiz not found or has no questions" });
      }

      // Calculate Score
      let score = 0;
      // Convert incoming string keys to numbers for reliable lookup
      const answersMap = new Map(Object.entries(input.answers).map(([k,v]) => [Number(k), v]));

      actualQuestions.forEach(q => {
        const studentAnswerIndex = answersMap.get(q.id);
        if (studentAnswerIndex !== undefined && studentAnswerIndex === q.correctOption) {
          score++;
        }
      });

      // Create Attempt Record
      const attempt = await storage.createAttempt({
        quizId: input.quizId,
        studentName: input.studentName,
        score: score,
        totalQuestions: actualQuestions.length,
        answers: input.answers,
      });

      res.status(201).json(attempt);

    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  // === SEED DATA ===
  await seedDatabase();

  return httpServer;
}

async function seedDatabase() {
  const quizzes = await storage.getQuizzes();
  if (quizzes.length === 0) {
    console.log("Seeding database...");
    
    const quiz = await storage.createQuiz({
      title: "General Knowledge Quiz",
      description: "A simple test to check your general awareness.",
    });

    await storage.createQuestion({
      quizId: quiz.id,
      text: "What is the capital of France?",
      options: ["London", "Berlin", "Paris", "Madrid"],
      correctOption: 2
    });

    await storage.createQuestion({
      quizId: quiz.id,
      text: "Which planet is known as the Red Planet?",
      options: ["Venus", "Mars", "Jupiter", "Saturn"],
      correctOption: 1
    });
    
    await storage.createQuestion({
      quizId: quiz.id,
      text: "Who wrote 'Romeo and Juliet'?",
      options: ["Charles Dickens", "William Shakespeare", "Mark Twain", "Jane Austen"],
      correctOption: 1
    });

     await storage.createQuestion({
      quizId: quiz.id,
      text: "What is the largest ocean on Earth?",
      options: ["Atlantic Ocean", "Indian Ocean", "Arctic Ocean", "Pacific Ocean"],
      correctOption: 3
    });
    
     await storage.createQuestion({
      quizId: quiz.id,
      text: "Which element has the chemical symbol 'O'?",
      options: ["Gold", "Silver", "Oxygen", "Iron"],
      correctOption: 2
    });

    console.log("Database seeded!");
  }
}

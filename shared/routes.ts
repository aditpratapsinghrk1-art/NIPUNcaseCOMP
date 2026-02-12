
import { z } from 'zod';
import { insertQuizSchema, insertQuestionSchema, insertAttemptSchema, quizzes, questions, attempts } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  quizzes: {
    list: {
      method: 'GET' as const,
      path: '/api/quizzes' as const,
      responses: {
        200: z.array(z.custom<typeof quizzes.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/quizzes/:id' as const,
      responses: {
        200: z.custom<typeof quizzes.$inferSelect & { questions: Omit<typeof questions.$inferSelect, 'correctOption'>[] }>(),
        404: errorSchemas.notFound,
      },
    },
    create: { // For seeding/admin
      method: 'POST' as const,
      path: '/api/quizzes' as const,
      input: insertQuizSchema,
      responses: {
        201: z.custom<typeof quizzes.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
  questions: { // For seeding/admin
    create: {
      method: 'POST' as const,
      path: '/api/questions' as const,
      input: insertQuestionSchema,
      responses: {
        201: z.custom<typeof questions.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
  attempts: {
    submit: {
      method: 'POST' as const,
      path: '/api/attempts' as const,
      input: z.object({
        studentName: z.string().min(1, "Name is required"),
        quizId: z.number(),
        answers: z.record(z.string(), z.number()), // Key comes as string from JSON, value is option index
      }),
      responses: {
        201: z.custom<typeof attempts.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound, // If quiz doesn't exist
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}

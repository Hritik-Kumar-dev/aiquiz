import { z } from "zod"

export const quizRequestSchema = z.object({
  subject: z.enum([
    "Physics",
    "Chemistry",
    "Biology",
    "Mathematics",
    "Computer Science",
    "English",
    "History",
    "Geography",
    "Economics",
    "Political Science",
    "Psychology",
    "Sociology",
  ]),
  topic: z.string().trim().min(2).max(120),
  difficulty: z.enum(["Foundation", "Balanced", "Challenge"]),
  questionCount: z
    .number()
    .int()
    .min(5)
    .max(30)
    .refine((count) => count % 5 === 0, {
      message: "Question count must increase in steps of five.",
    }),
})

export const quizQuestionSchema = z.object({
  id: z.string().min(1),
  concept: z.string().min(1),
  prompt: z.string().min(1),
  options: z
    .array(
      z.object({
        id: z.string().min(1),
        label: z.string().min(1),
      }),
    )
    .length(4),
  correctOptionId: z.string().min(1),
  explanation: z.string().min(1),
})

export const quizGenerationResponseSchema = z.object({
  source: z.literal("gemini"),
  questions: z.array(quizQuestionSchema).min(5).max(30),
})

import { z } from "zod"

export const aiQuestionReviewSchema = z.object({
  questionId: z.string().min(1),
  whyIncorrect: z.string().min(1),
  solutionSteps: z.array(z.string().min(1)).min(1).max(4),
  studyTip: z.string().min(1),
})

export const aiQuizReviewSchema = z.object({
  summary: z.string().min(1),
  strengths: z.array(z.string().min(1)).max(3),
  focusAreas: z.array(z.string().min(1)).max(3),
  questions: z.array(aiQuestionReviewSchema).max(30),
})

export type AiQuizReview = z.infer<typeof aiQuizReviewSchema>

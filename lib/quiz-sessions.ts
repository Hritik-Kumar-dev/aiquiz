import { z } from "zod"

import type { QuizConfig, QuizQuestion } from "@/lib/quiz"

export const quizSessionListItemSchema = z.object({
  id: z.string().min(1),
  subject: z.string().min(1),
  topic: z.string().min(1),
  difficulty: z.string().min(1),
  score: z.number().int().min(0),
  questionCount: z.number().int().min(1),
  source: z.enum(["gemini", "demo"]),
  createdAt: z.string().datetime(),
})

export type QuizSessionListItem = z.infer<typeof quizSessionListItemSchema>

export const quizSessionsResponseSchema = z.object({
  sessions: z.array(quizSessionListItemSchema),
  summary: z.object({
    sessionCount: z.number().int().min(0),
    totalCorrect: z.number().int().min(0),
    totalQuestions: z.number().int().min(0),
  }),
})

export type QuizSessionsResponse = z.infer<typeof quizSessionsResponseSchema>

export type SaveQuizSession = {
  config: QuizConfig
  questions: readonly QuizQuestion[]
  answers: Readonly<Record<string, string>>
  score: number
  source: "gemini" | "demo"
  timings: Readonly<Record<string, number>>
}

export const quizSessionsQueryKey = ["quiz-sessions"] as const

export async function fetchQuizSessions(): Promise<QuizSessionsResponse> {
  const response = await fetch("/api/sessions")
  const body: unknown = await response.json().catch(() => null)
  const parsed = quizSessionsResponseSchema.safeParse(body)

  if (!response.ok || !parsed.success) {
    throw new Error(
      "Your latest quiz history could not be loaded. Refresh the page to try again.",
    )
  }

  return parsed.data
}

export async function createQuizSession(
  session: SaveQuizSession,
): Promise<QuizSessionListItem> {
  const response = await fetch("/api/sessions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(session),
  })
  const body: unknown = await response.json().catch(() => null)
  const parsed = z
    .object({ session: quizSessionListItemSchema })
    .safeParse(body)

  if (!response.ok || !parsed.success) {
    throw new Error(
      "The quiz was completed, but the result could not be saved. Your on-screen result remains available.",
    )
  }

  return parsed.data.session
}

export function withOptimisticSession(
  current: QuizSessionsResponse | undefined,
  session: QuizSessionListItem,
): QuizSessionsResponse {
  const previous = current ?? {
    sessions: [],
    summary: { sessionCount: 0, totalCorrect: 0, totalQuestions: 0 },
  }

  return {
    sessions: [session, ...previous.sessions].slice(0, 50),
    summary: {
      sessionCount: previous.summary.sessionCount + 1,
      totalCorrect: previous.summary.totalCorrect + session.score,
      totalQuestions:
        previous.summary.totalQuestions + session.questionCount,
    },
  }
}

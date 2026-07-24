import { z } from "zod"

import { auth } from "@/lib/auth"
import { getPrismaClient } from "@/lib/prisma"
import { quizQuestionSchema, quizRequestSchema } from "@/lib/quiz-schema"

const saveSessionSchema = z.object({
  config: quizRequestSchema,
  questions: z.array(quizQuestionSchema).min(5).max(30),
  answers: z.record(z.string(), z.string()),
  score: z.number().int().min(0).max(30),
  source: z.enum(["gemini", "demo"]),
  // timings: questionId → seconds spent. Optional so old clients still work.
  timings: z.record(z.string(), z.number().int().min(0)).optional(),
})

export async function POST(request: Request) {
  const authSession = await auth.api.getSession({
    headers: request.headers,
  })

  if (!authSession) {
    return Response.json(
      {
        error: {
          code: "UNAUTHENTICATED",
          message: "Sign in before saving a quiz result.",
        },
      },
      { status: 401 },
    )
  }

  const body: unknown = await request.json().catch(() => null)
  const parsed = saveSessionSchema.safeParse(body)

  if (!parsed.success) {
    return Response.json(
      {
        error: {
          code: "INVALID_SESSION",
          message:
            "The completed quiz could not be saved because its result data was invalid. Your on-screen result remains available.",
        },
      },
      { status: 400 },
    )
  }

  const prisma = getPrismaClient()
  if (!prisma) {
    return Response.json(
      {
        error: {
          code: "DATABASE_NOT_CONFIGURED",
          message:
            "The database is not configured, so this result was not saved. Your on-screen result remains available.",
        },
      },
      { status: 503 },
    )
  }

  try {
    const session = await prisma.quizSession.create({
      data: {
        subject: parsed.data.config.subject,
        topic: parsed.data.config.topic,
        difficulty: parsed.data.config.difficulty,
        questionCount: parsed.data.config.questionCount,
        score: parsed.data.score,
        source: parsed.data.source,
        questions: parsed.data.questions,
        answers: parsed.data.answers,
        timings: parsed.data.timings ?? {},
        userId: authSession.user.id,
      },
      select: { id: true },
    })

    return Response.json({ sessionId: session.id }, { status: 201 })
  } catch (error: unknown) {
    const reason =
      error instanceof Error ? error.message : "The database returned an unknown error."
    console.error(`Saving quiz session failed: ${reason}`)
    return Response.json(
      {
        error: {
          code: "SESSION_SAVE_FAILED",
          message:
            "The quiz was completed, but the result could not be saved. Your on-screen result remains available.",
        },
      },
      { status: 503 },
    )
  }
}

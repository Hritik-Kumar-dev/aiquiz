import { createGoogleGenerativeAI } from "@ai-sdk/google"
import { generateText, Output } from "ai"
import { z } from "zod"

import { auth } from "@/lib/auth"
import { quizRequestSchema } from "@/lib/quiz-schema"

const generatedQuizSchema = z.object({
  questions: z
    .array(
      z.object({
        concept: z.string().min(1),
        prompt: z.string().min(1),
        optionLabels: z.array(z.string().min(1)).length(4),
        correctOptionIndex: z.number().int().min(0).max(3),
        explanation: z.string().min(1),
      }),
    )
    .min(5)
    .max(30),
})

const optionIds = ["a", "b", "c", "d"] as const

export async function POST(request: Request) {
  const session = await auth.api.getSession({
    headers: request.headers,
  })

  if (!session) {
    return Response.json(
      {
        error: {
          code: "UNAUTHENTICATED",
          message: "Sign in before generating a quiz.",
        },
      },
      { status: 401 },
    )
  }

  const body: unknown = await request.json().catch(() => null)
  const parsedRequest = quizRequestSchema.safeParse(body)

  if (!parsedRequest.success) {
    return Response.json(
      {
        error: {
          code: "INVALID_QUIZ_REQUEST",
          message:
            "The quiz settings were incomplete or invalid. Review the subject, topic, difficulty, and question count, then try again.",
        },
      },
      { status: 400 },
    )
  }

  const apiKey =
    process.env.GOOGLE_GENERATIVE_AI_API_KEY ?? process.env.GEMINI_API_KEY

  if (!apiKey) {
    return Response.json(
      {
        error: {
          code: "GEMINI_NOT_CONFIGURED",
          message:
            "Gemini is not configured. Add GOOGLE_GENERATIVE_AI_API_KEY to the environment; the local demo question bank remains available.",
        },
      },
      { status: 503 },
    )
  }

  const config = parsedRequest.data
  const google = createGoogleGenerativeAI({ apiKey })
  const modelId =
    process.env.GOOGLE_GENERATIVE_AI_MODEL ?? "gemini-3.5-flash-lite"

  try {
    const result = await generateText({
      model: google(modelId),
      maxOutputTokens: 20_000,
      output: Output.object({
        schema: generatedQuizSchema,
        name: "adaptive_quiz",
        description: "A concise, accurate multiple-choice learning quiz.",
      }),
      system:
        "You are an expert assessment designer. Create accurate, age-appropriate questions with one unambiguously correct answer. Avoid trick wording. Explanations must teach the underlying idea in one or two concise sentences.",
      prompt: `Create exactly ${config.questionCount} ${config.difficulty.toLowerCase()}-difficulty multiple-choice questions.
Subject: ${config.subject}
Topic or learning goal: ${config.topic}

Requirements:
- Four plausible answer options per question.
- Vary recall, application, and reasoning.
- Do not repeat questions or test the same fact twice.
- Keep each prompt concise.
- Make every explanation useful after a wrong answer.
- Do not use markdown.`,
    })

    if (result.output.questions.length !== config.questionCount) {
      return Response.json(
        {
          error: {
            code: "INCOMPLETE_GEMINI_RESPONSE",
            message:
              "Gemini returned an incomplete quiz. Your settings are preserved; try generating it again.",
          },
        },
        { status: 502 },
      )
    }

    const questions = result.output.questions.map((question, questionIndex) => ({
      id: `gemini-${questionIndex + 1}`,
      concept: question.concept,
      prompt: question.prompt,
      options: question.optionLabels.map((label, optionIndex) => ({
        id: optionIds[optionIndex] ?? `${optionIndex}`,
        label,
      })),
      correctOptionId: optionIds[question.correctOptionIndex],
      explanation: question.explanation,
    }))

    return Response.json({ source: "gemini", questions })
  } catch (error: unknown) {
    const reason =
      error instanceof Error ? error.message : "The provider returned an unknown error."
    console.error(`Gemini quiz generation failed: ${reason}`)
    return Response.json(
      {
        error: {
          code: "GEMINI_GENERATION_FAILED",
          message:
            "Gemini could not generate the quiz right now. Your settings are preserved and the local demo question bank remains available.",
        },
      },
      { status: 502 },
    )
  }
}

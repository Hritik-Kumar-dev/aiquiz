"use client"

import { useMemo, useState } from "react"
import { useMutation } from "@tanstack/react-query"
import {
  CheckIcon,
  CircleAlertIcon,
  Clock3Icon,
  SparklesIcon,
  XIcon,
} from "lucide-react"
import { z } from "zod"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { PrintStudySheet } from "@/components/print-study-sheet"
import type { QuizQuestion } from "@/lib/quiz"
import type { QuizPerformance } from "@/lib/quiz-performance"
import { aiQuizReviewSchema, type AiQuizReview } from "@/lib/quiz-review"
import { cn } from "@/lib/utils"

const reviewResponseSchema = z.object({
  review: aiQuizReviewSchema,
  cached: z.boolean(),
})

type SessionReviewProps = {
  sessionId: string
  subject: string
  topic: string
  difficulty: string
  date: string
  performance: QuizPerformance
  questions: readonly QuizQuestion[]
  answers: Readonly<Record<string, string>>
  timings: Readonly<Record<string, number>>
  initialReview: AiQuizReview | null
}

export function SessionReview({
  sessionId,
  subject,
  topic,
  difficulty,
  date,
  performance,
  questions,
  answers,
  timings,
  initialReview,
}: SessionReviewProps) {
  const [review, setReview] = useState<AiQuizReview | null>(initialReview)
  const reviewMutation = useMutation({
    mutationKey: ["quiz-review", sessionId],
    mutationFn: async () => {
      const response = await fetch(`/api/sessions/${sessionId}/review`, {
        method: "POST",
      })
      const body: unknown = await response.json().catch(() => null)
      const parsed = reviewResponseSchema.safeParse(body)

      if (response.ok && parsed.success) return parsed.data.review

      const message =
        typeof body === "object" &&
        body !== null &&
        "error" in body &&
        typeof body.error === "object" &&
        body.error !== null &&
        "message" in body.error &&
        typeof body.error.message === "string"
          ? body.error.message
          : "The AI review could not be generated. Your saved answers remain available."
      throw new Error(message)
    },
    onSuccess: (generatedReview) => setReview(generatedReview),
  })

  const reviewByQuestionId = useMemo(
    () =>
      new Map(
        review?.questions.map((question) => [
          question.questionId,
          question,
        ]) ?? [],
      ),
    [review],
  )

  return (
    <section className="mt-14 border-t border-foreground/15 pt-12">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
        <div>
          <p className="text-sm font-medium text-muted-foreground">
            Question review
          </p>
          <h2 className="mt-2 font-heading text-5xl font-medium tracking-[-0.04em]">
            Revisit every decision
          </h2>
          <p className="mt-4 max-w-2xl leading-7 text-muted-foreground">
            Compare your answer with the correct option. Generate the deeper AI
            analysis when you want a diagnosis and a practical next step.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <PrintStudySheet
            subject={subject}
            topic={topic}
            difficulty={difficulty}
            date={date}
            performance={performance}
            questions={questions}
            answers={answers}
            timings={timings}
            review={review}
          />
          {!review && (
            <Button
              size="lg"
              onClick={() => reviewMutation.mutate()}
              disabled={reviewMutation.isPending}
              className="w-fit"
            >
              {reviewMutation.isPending ? (
                <Spinner data-icon="inline-start" />
              ) : (
                <SparklesIcon data-icon="inline-start" />
              )}
              {reviewMutation.isPending
                ? "Analysing answers"
                : "Generate AI analysis"}
            </Button>
          )}
        </div>
      </div>

      {reviewMutation.error && (
        <Alert variant="destructive" className="mt-6">
          <CircleAlertIcon aria-hidden="true" />
          <AlertTitle>AI analysis unavailable</AlertTitle>
          <AlertDescription>{reviewMutation.error.message}</AlertDescription>
        </Alert>
      )}

      {review && (
        <div className="mt-8 grid gap-8 border-y border-foreground/15 py-7 lg:grid-cols-[minmax(0,1.2fr)_minmax(15rem,0.8fr)]">
          <div>
            <p className="text-xs font-medium text-muted-foreground">
              Overall diagnosis
            </p>
            <p className="mt-3 max-w-3xl text-lg leading-8">{review.summary}</p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-1">
            <ReviewList title="Strengths" items={review.strengths} />
            <ReviewList title="Focus areas" items={review.focusAreas} />
          </div>
        </div>
      )}

      <div className="mt-10 border-t border-foreground/15">
        {questions.map((question, index) => {
          const selectedOptionId = answers[question.id]
          const isCorrect = selectedOptionId === question.correctOptionId
          const isSkipped = selectedOptionId === undefined
          const aiQuestionReview = reviewByQuestionId.get(question.id)

          return (
            <article
              key={question.id}
              className="grid gap-7 border-b border-foreground/15 py-9 lg:grid-cols-[3rem_minmax(0,1fr)]"
            >
              <div>
                <span className="text-sm tabular-nums text-muted-foreground">
                  {String(index + 1).padStart(2, "0")}
                </span>
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <span
                    className={cn(
                      "inline-flex min-h-7 items-center gap-1.5 px-2 text-xs font-semibold",
                      isCorrect
                        ? "bg-secondary text-secondary-foreground"
                        : isSkipped
                          ? "bg-muted text-muted-foreground"
                          : "bg-destructive/10 text-destructive",
                    )}
                  >
                    {isCorrect ? (
                      <CheckIcon className="size-3.5" aria-hidden="true" />
                    ) : isSkipped ? (
                      "Skipped"
                    ) : (
                      <XIcon className="size-3.5" aria-hidden="true" />
                    )}
                    {!isSkipped && (isCorrect ? "Correct" : "Incorrect")}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    {question.concept}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs tabular-nums text-muted-foreground">
                    <Clock3Icon className="size-3.5" aria-hidden="true" />
                    {formatQuestionTime(timings[question.id])}
                  </span>
                </div>

                <h3 className="mt-4 max-w-4xl font-heading text-3xl leading-[1.12] font-medium tracking-[-0.03em]">
                  {question.prompt}
                </h3>

                <div className="mt-7 border-t border-foreground/15">
                  {question.options.map((option) => {
                    const isSelected = option.id === selectedOptionId
                    const isAnswer = option.id === question.correctOptionId

                    return (
                      <div
                        key={option.id}
                        className={cn(
                          "grid min-h-13 grid-cols-[2rem_minmax(0,1fr)_auto] items-center gap-3 border-b border-foreground/15 px-2 py-3 text-sm",
                          isAnswer && "bg-secondary/45",
                          isSelected && !isAnswer && "bg-destructive/7",
                        )}
                      >
                        <span className="font-semibold uppercase">
                          {option.id}
                        </span>
                        <span>{option.label}</span>
                        <span className="text-xs font-medium text-muted-foreground">
                          {isAnswer && isSelected
                            ? "Your answer · correct"
                            : isAnswer
                              ? "Correct answer"
                              : isSelected
                                ? "Your answer"
                                : ""}
                        </span>
                      </div>
                    )
                  })}
                </div>

                <div className="mt-7 grid gap-7 lg:grid-cols-2">
                  <ReviewSection
                    title={isCorrect ? "Why it works" : "Solution"}
                    text={question.explanation}
                  />
                  {aiQuestionReview && (
                    <div>
                      <p className="text-xs font-medium text-muted-foreground">
                        AI diagnosis
                      </p>
                      <p className="mt-3 leading-7">
                        {aiQuestionReview.whyIncorrect}
                      </p>
                      <ol className="mt-4 space-y-2 text-sm leading-6 text-muted-foreground">
                        {aiQuestionReview.solutionSteps.map((step, stepIndex) => (
                          <li
                            key={`${question.id}-step-${stepIndex}`}
                            className="grid grid-cols-[1.5rem_minmax(0,1fr)] gap-2"
                          >
                            <span className="tabular-nums">
                              {stepIndex + 1}.
                            </span>
                            <span>{step}</span>
                          </li>
                        ))}
                      </ol>
                      <p className="mt-4 border-l-2 border-accent pl-4 text-sm leading-6">
                        {aiQuestionReview.studyTip}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}

function ReviewSection({ title, text }: { title: string; text: string }) {
  return (
    <div>
      <p className="text-xs font-medium text-muted-foreground">{title}</p>
      <p className="mt-3 leading-7">{text}</p>
    </div>
  )
}

function ReviewList({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <p className="text-xs font-medium text-muted-foreground">{title}</p>
      {items.length === 0 ? (
        <p className="mt-2 text-sm text-muted-foreground">None identified</p>
      ) : (
        <ul className="mt-2 space-y-1.5 text-sm">
          {items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      )}
    </div>
  )
}

function formatQuestionTime(seconds: number | undefined): string {
  if (seconds === undefined) return "Not recorded"
  if (seconds < 60) return `${seconds}s`
  const minutes = Math.floor(seconds / 60)
  const remainder = seconds % 60
  return `${minutes}m ${remainder}s`
}

import { getScore, type QuizQuestion } from "@/lib/quiz"

export type QuizPerformance = {
  total: number
  attempted: number
  correct: number
  incorrect: number
  skipped: number
  accuracy: number
  completion: number
}

export const QuizPerformance = {
  from(
    questions: readonly QuizQuestion[],
    answers: Readonly<Record<string, string>>,
  ): QuizPerformance {
    const attempted = questions.filter(
      (question) => answers[question.id] !== undefined,
    ).length
    const correct = getScore(questions, answers)
    const total = questions.length

    return {
      total,
      attempted,
      correct,
      incorrect: Math.max(attempted - correct, 0),
      skipped: Math.max(total - attempted, 0),
      accuracy:
        attempted === 0 ? 0 : Math.round((correct / attempted) * 100),
      completion: total === 0 ? 0 : Math.round((attempted / total) * 100),
    }
  },
} as const

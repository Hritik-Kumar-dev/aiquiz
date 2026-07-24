"use client"

import { PrinterIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import type { QuizQuestion } from "@/lib/quiz"
import type { QuizPerformance } from "@/lib/quiz-performance"
import type { AiQuizReview } from "@/lib/quiz-review"

type PrintStudySheetProps = {
  subject: string
  topic: string
  difficulty: string
  date: string
  performance: QuizPerformance
  questions: readonly QuizQuestion[]
  answers: Readonly<Record<string, string>>
  timings: Readonly<Record<string, number>>
  review: AiQuizReview | null
}

export function PrintStudySheet({
  subject,
  topic,
  difficulty,
  date,
  performance,
  questions,
  answers,
  timings,
  review,
}: PrintStudySheetProps) {
  return (
    <>
      {/* Trigger button — visible on screen only */}
      <Button
        variant="outline"
        size="lg"
        className="w-fit print:hidden"
        onClick={() => window.print()}
      >
        <PrinterIcon data-icon="inline-start" />
        Print / Save as PDF
      </Button>

      {/* Sheet — hidden on screen, printed only */}
      <div
        id="keen-study-sheet"
        className="hidden print:block"
        aria-hidden="true"
      >
        <div className="sheet-watermark" aria-hidden="true">
          KEEN
        </div>
        <div className="sheet-corner-mark" aria-hidden="true">
          K
        </div>
        {/* ── Cover ── */}
        <header className="sheet-header">
          <div className="sheet-brand-row">
            <div className="sheet-brand">KEEN / PERFORMANCE REPORT</div>
            <div className="sheet-document-id">
              {date.replaceAll(" ", "-").toUpperCase()}
            </div>
          </div>
          <div className="sheet-meta">
            <span>{subject}</span>
            <span className="sheet-sep">·</span>
            <span>{difficulty}</span>
            <span className="sheet-sep">·</span>
            <span>{date}</span>
          </div>
          <h1 className="sheet-title">{topic}</h1>
          <div className="sheet-score-row">
            <ScorePill label="Score" value={`${performance.correct}/${performance.total}`} />
            <ScorePill label="Accuracy" value={`${performance.accuracy}%`} />
            <ScorePill label="Completion" value={`${performance.completion}%`} />
            <ScorePill label="Skipped" value={`${performance.skipped}`} />
            <ScorePill
              label="Total time"
              value={formatPrintTime(
                Object.values(timings).reduce((total, time) => total + time, 0),
              )}
            />
          </div>
        </header>

        {/* ── AI summary block (only if review present) ── */}
        {review && (
          <section className="sheet-section">
            <h2 className="sheet-section-title">AI Diagnosis</h2>
            <p className="sheet-body">{review.summary}</p>

            <div className="sheet-two-col">
              {review.strengths.length > 0 && (
                <div>
                  <h3 className="sheet-label">Strengths</h3>
                  <ul className="sheet-list">
                    {review.strengths.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                </div>
              )}
              {review.focusAreas.length > 0 && (
                <div>
                  <h3 className="sheet-label">Focus Areas</h3>
                  <ul className="sheet-list">
                    {review.focusAreas.map((f) => (
                      <li key={f}>{f}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </section>
        )}

        {/* ── Per-question breakdown ── */}
        <section className="sheet-section">
          <h2 className="sheet-section-title">Question Review</h2>

          {questions.map((question, index) => {
            const selectedId = answers[question.id]
            const isCorrect = selectedId === question.correctOptionId
            const isSkipped = selectedId === undefined
            const aiEntry = review?.questions.find(
              (q) => q.questionId === question.id,
            )

            return (
              <div key={question.id} className="sheet-question">
                {/* Question header */}
                <div className="sheet-q-header">
                  <span className="sheet-q-num">{String(index + 1).padStart(2, "0")}</span>
                  <span
                    className={
                      isCorrect
                        ? "sheet-badge sheet-badge-correct"
                        : isSkipped
                          ? "sheet-badge sheet-badge-skipped"
                          : "sheet-badge sheet-badge-incorrect"
                    }
                  >
                    {isCorrect ? "Correct" : isSkipped ? "Skipped" : "Incorrect"}
                  </span>
                  <span className="sheet-concept">{question.concept}</span>
                  <span className="sheet-question-time">
                    {formatPrintTime(timings[question.id])}
                  </span>
                </div>

                {/* Prompt */}
                <p className="sheet-prompt">{question.prompt}</p>

                {/* Options */}
                <div className="sheet-options">
                  {question.options.map((option) => {
                    const isSelected = option.id === selectedId
                    const isAnswer = option.id === question.correctOptionId
                    return (
                      <div
                        key={option.id}
                        className={
                          isAnswer
                            ? "sheet-option sheet-option-correct"
                            : isSelected && !isAnswer
                              ? "sheet-option sheet-option-wrong"
                              : "sheet-option"
                        }
                      >
                        <span className="sheet-option-id">{option.id.toUpperCase()}</span>
                        <span className="sheet-option-label">{option.label}</span>
                        {isAnswer && isSelected && (
                          <span className="sheet-option-tag">Your answer · correct</span>
                        )}
                        {isAnswer && !isSelected && (
                          <span className="sheet-option-tag">Correct answer</span>
                        )}
                        {isSelected && !isAnswer && (
                          <span className="sheet-option-tag">Your answer</span>
                        )}
                      </div>
                    )
                  })}
                </div>

                {/* Explanation */}
                <div className="sheet-explanation">
                  <span className="sheet-label">
                    {isCorrect ? "Why it works" : "Solution"}
                  </span>
                  <p>{question.explanation}</p>
                </div>

                {/* AI diagnosis for this question */}
                {aiEntry && (
                  <div className="sheet-ai-entry">
                    <span className="sheet-label">AI Diagnosis</span>
                    <p>{aiEntry.whyIncorrect}</p>
                    {aiEntry.solutionSteps.length > 0 && (
                      <ol className="sheet-steps">
                        {aiEntry.solutionSteps.map((step, i) => (
                          <li key={`${question.id}-step-${i}`}>{step}</li>
                        ))}
                      </ol>
                    )}
                    <p className="sheet-tip">{aiEntry.studyTip}</p>
                  </div>
                )}
              </div>
            )
          })}
        </section>

        <footer className="sheet-footer">
          <span>KEEN / PERSONAL LEARNING INTELLIGENCE</span>
          <span>Generated {date}</span>
        </footer>
      </div>
    </>
  )
}

function formatPrintTime(seconds: number | undefined): string {
  if (seconds === undefined) return "—"
  if (seconds < 60) return `${seconds}s`
  const minutes = Math.floor(seconds / 60)
  return `${minutes}m ${seconds % 60}s`
}

function ScorePill({ label, value }: { label: string; value: string }) {
  return (
    <div className="sheet-pill">
      <span className="sheet-pill-label">{label}</span>
      <span className="sheet-pill-value">{value}</span>
    </div>
  )
}

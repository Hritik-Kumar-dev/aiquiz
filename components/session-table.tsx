"use client"

import { useQuery } from "@tanstack/react-query"
import Link from "next/link"
import {
  ArrowRightIcon,
  HistoryIcon,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  fetchQuizSessions,
  quizSessionsQueryKey,
  type QuizSessionsResponse,
} from "@/lib/quiz-sessions"

type SessionTableProps = {
  initialData: QuizSessionsResponse
  mode: "history" | "recent"
}

function useQuizSessions(initialData: QuizSessionsResponse) {
  return useQuery({
    queryKey: quizSessionsQueryKey,
    queryFn: fetchQuizSessions,
    initialData,
    refetchOnMount: "always",
  })
}

export function DashboardMetrics({
  initialData,
}: {
  initialData: QuizSessionsResponse
}) {
  const { data } = useQuizSessions(initialData)
  const average =
    data.summary.totalQuestions === 0
      ? 0
      : Math.round(
          (data.summary.totalCorrect / data.summary.totalQuestions) * 100,
        )

  return (
    <dl className="grid border-b border-foreground/15 sm:grid-cols-3">
      <Metric
        label="Quizzes completed"
        value={`${data.summary.sessionCount}`}
        note="All time"
      />
      <Metric
        label="Average mastery"
        value={`${average}%`}
        note="Across every answer"
        bordered
      />
      <Metric
        label="Questions answered"
        value={`${data.summary.totalQuestions}`}
        note={`${data.summary.totalCorrect} correct`}
      />
    </dl>
  )
}

export function SessionTable({ initialData, mode }: SessionTableProps) {
  const query = useQuizSessions(initialData)
  const sessions =
    mode === "recent" ? query.data.sessions.slice(0, 5) : query.data.sessions

  if (sessions.length === 0) {
    return (
      <Empty className="min-h-72 border border-dashed border-foreground/20 bg-transparent">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <HistoryIcon />
          </EmptyMedia>
          <EmptyTitle>No quiz history yet</EmptyTitle>
          <EmptyDescription>
            Finish a quiz and its score will appear here.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button render={<Link href="/dashboard/quiz" />}>
            Start your first quiz
          </Button>
        </EmptyContent>
      </Empty>
    )
  }

  return (
    <div className="surface-shadow bg-card px-1 sm:px-4">
      <Table className="tabular-nums">
        <TableCaption className="sr-only">
          {mode === "recent"
            ? "Your five latest quiz sessions"
            : "Your quiz session history"}
        </TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Topic</TableHead>
            <TableHead>Subject</TableHead>
            {mode === "history" && <TableHead>Difficulty</TableHead>}
            {mode === "history" && <TableHead>Source</TableHead>}
            <TableHead>Date</TableHead>
            <TableHead className="text-right">Score</TableHead>
            <TableHead className="text-right">
              <span className="sr-only">Review</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sessions.map((quiz) => {
            const isPending = quiz.id.startsWith("pending-")
            return (
              <TableRow key={quiz.id} className="h-16">
                <TableCell className="max-w-72 truncate font-semibold">
                  {quiz.topic}
                </TableCell>
                <TableCell>{quiz.subject}</TableCell>
                {mode === "history" && (
                  <TableCell>{quiz.difficulty}</TableCell>
                )}
                {mode === "history" && (
                  <TableCell>
                    <Badge variant="outline">
                      {quiz.source === "gemini" ? "Gemini" : "Demo"}
                    </Badge>
                  </TableCell>
                )}
                <TableCell className="text-muted-foreground">
                  {formatFullDate(quiz.createdAt)}
                </TableCell>
                <TableCell className="text-right font-semibold">
                  {quiz.score}/{quiz.questionCount}
                </TableCell>
                <TableCell className="text-right">
                  {isPending ? (
                    <Badge variant="secondary">Saving</Badge>
                  ) : (
                    <Button
                      variant="ghost"
                      size="sm"
                      render={
                        <Link href={`/dashboard/history/${quiz.id}`} />
                      }
                    >
                      Review
                      <ArrowRightIcon data-icon="inline-end" />
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
      {query.isError && (
        <p className="px-2 py-3 text-sm text-destructive">
          The live refresh failed. The last loaded history is still shown.
        </p>
      )}
    </div>
  )
}

function Metric({
  label,
  value,
  note,
  bordered = false,
}: {
  label: string
  value: string
  note: string
  bordered?: boolean
}) {
  return (
    <div
      className={
        bordered
          ? "border-y border-foreground/15 py-7 sm:border-x sm:border-y-0 sm:px-7 sm:py-8"
          : "py-7 sm:px-7 sm:py-8"
      }
    >
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="mt-3 flex items-baseline justify-between gap-4">
        <span className="font-heading text-4xl font-medium tracking-[-0.04em] tabular-nums sm:text-5xl">
          {value}
        </span>
        <span className="text-xs text-muted-foreground">{note}</span>
      </dd>
    </div>
  )
}

function formatFullDate(date: string): string {
  return new Intl.DateTimeFormat("en", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(date))
}

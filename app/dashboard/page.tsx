import Link from "next/link"
import { ArrowRightIcon, HistoryIcon, PlusIcon, TrophyIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { requirePrismaClient } from "@/lib/prisma"
import { requireSession } from "@/lib/session"
import { cn } from "@/lib/utils"

export default async function DashboardPage() {
  const session = await requireSession()
  const prisma = requirePrismaClient()

  const [summary, recentSessions, allSessions] = await Promise.all([
    prisma.quizSession.aggregate({
      where: { userId: session.user.id },
      _count: { id: true },
      _sum: { score: true, questionCount: true },
    }),
    prisma.quizSession.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
      take: 5,
      select: {
        id: true,
        subject: true,
        topic: true,
        score: true,
        questionCount: true,
        difficulty: true,
        createdAt: true,
      },
    }),
    // Lightweight fetch to compute leaderboard rank without duplicating the full logic
    prisma.quizSession.findMany({
      where: { userId: { not: null } },
      select: { userId: true, score: true, questionCount: true },
    }),
  ])

  const totalQuestions = summary._sum.questionCount ?? 0
  const totalCorrect = summary._sum.score ?? 0
  const averageScore =
    totalQuestions === 0 ? 0 : Math.round((totalCorrect / totalQuestions) * 100)
  const firstName = session.user.name.split(/\s+/).filter(Boolean)[0] ?? "there"

  // Compute leaderboard rank (same logic as leaderboard page, min 3 sessions)
  const byUser = new Map<string, { score: number; questions: number; count: number }>()
  for (const s of allSessions as Array<{ userId: string; score: number; questionCount: number }>) {
    const existing = byUser.get(s.userId)
    if (existing) {
      existing.score += s.score
      existing.questions += s.questionCount
      existing.count += 1
    } else {
      byUser.set(s.userId, { score: s.score, questions: s.questionCount, count: 1 })
    }
  }
  const ranked = [...byUser.entries()]
    .filter(([, v]) => v.count >= 3)
    .map(([id, v]) => ({
      userId: id,
      accuracy: v.questions === 0 ? 0 : Math.round((v.score / v.questions) * 100),
    }))
    .sort((a, b) => b.accuracy - a.accuracy)
  const leaderboardRank = ranked.findIndex((r) => r.userId === session.user.id) + 1 || null
  const qualifiesForBoard = (byUser.get(session.user.id)?.count ?? 0) >= 3
  const sessionsCompleted = byUser.get(session.user.id)?.count ?? 0
  const sessionsNeeded = Math.max(0, 3 - sessionsCompleted)
  return (
    <main className="mx-auto w-full max-w-[90rem] px-5 py-10 sm:px-8 lg:px-12 lg:py-14">
      <section className="grid gap-8 border-b border-foreground/15 pb-10 lg:grid-cols-[1fr_auto] lg:items-end">
        <div>
          <p className="text-sm font-medium text-muted-foreground">
            Your learning space
          </p>
          <h1 className="mt-3 max-w-[18ch] font-heading text-5xl leading-[0.95] font-medium tracking-[-0.045em] sm:text-6xl">
            Welcome back, {firstName}.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground">
            Start a fresh check or review the signal from your latest sessions.
          </p>
        </div>
        <Button
          size="lg"
          className="w-fit"
          render={<Link href="/dashboard/quiz" />}
        >
          Start a new quiz
          <PlusIcon data-icon="inline-end" />
        </Button>
      </section>

      <dl className="grid border-b border-foreground/15 sm:grid-cols-3">
        <Metric
          label="Quizzes completed"
          value={`${summary._count.id}`}
          note="All time"
        />
        <Metric
          label="Average mastery"
          value={`${averageScore}%`}
          note="Across every answer"
          bordered
        />
        <Metric
          label="Questions answered"
          value={`${totalQuestions}`}
          note={`${totalCorrect} correct`}
        />
      </dl>

      <section className="grid gap-12 pt-12 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-16">
        <div>
          <div className="flex items-end justify-between gap-5">
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                Latest work
              </p>
              <h2 className="mt-2 font-heading text-4xl font-medium tracking-[-0.035em]">
                Recent sessions
              </h2>
            </div>
            <Link
              href="/dashboard/history"
              className="inline-flex min-h-10 items-center gap-1.5 text-sm font-medium underline decoration-foreground/20 underline-offset-5 transition-[text-decoration-color] hover:decoration-foreground"
            >
              View history
              <ArrowRightIcon className="size-4" aria-hidden="true" />
            </Link>
          </div>

          {recentSessions.length === 0 ? (
            <Empty className="mt-8 min-h-72 border border-dashed border-foreground/20 bg-transparent">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <HistoryIcon />
                </EmptyMedia>
                <EmptyTitle>No sessions yet</EmptyTitle>
                <EmptyDescription>
                  Complete a quiz and your result will appear here.
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Button render={<Link href="/dashboard/quiz" />}>
                  Create your first quiz
                </Button>
              </EmptyContent>
            </Empty>
          ) : (
            <div className="mt-8 border-t border-foreground/15">
              {recentSessions.map((quiz) => {
                const percentage = Math.round(
                  (quiz.score / quiz.questionCount) * 100,
                )

                return (
                  <Link
                    key={quiz.id}
                    href={`/dashboard/history/${quiz.id}`}
                    className="group grid gap-4 border-b border-foreground/15 px-3 py-5 transition-[background-color] hover:bg-muted/45 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-base font-semibold">
                        {quiz.topic}
                      </p>
                      <p className="mt-1.5 text-sm text-muted-foreground">
                        {quiz.subject} · {quiz.difficulty} ·{" "}
                        {formatDate(quiz.createdAt)}
                      </p>
                    </div>
                    <div className="flex items-baseline gap-2 sm:text-right">
                      <span className="font-heading text-3xl font-medium tracking-[-0.04em] tabular-nums">
                        {percentage}
                      </span>
                      <span className="text-sm text-muted-foreground">%</span>
                      <span className="ml-2 text-xs text-muted-foreground tabular-nums">
                        {quiz.score}/{quiz.questionCount}
                      </span>
                    </div>
                  </Link>
                )
              })}
            </div>
          )}
        </div>

        <aside className="h-fit bg-secondary p-7 sm:p-8">
          <p className="text-sm font-medium text-secondary-foreground/65">
            Leaderboard
          </p>

          {qualifiesForBoard && leaderboardRank !== null ? (
            <>
              <p className="mt-6 font-heading text-6xl leading-none font-medium tracking-[-0.05em] tabular-nums">
                #{leaderboardRank}
              </p>
              <h2 className="mt-8 text-lg font-semibold">Your global rank.</h2>
              <p className="mt-2 text-sm leading-6 text-secondary-foreground/70">
                Based on average accuracy across all your sessions.
              </p>
            </>
          ) : (
            <>
              <div className="mt-6 flex items-center gap-3">
                <TrophyIcon className="size-8 text-secondary-foreground/40" aria-hidden="true" />
              </div>
              <h2 className="mt-4 text-lg font-semibold">Join the board.</h2>
              <p className="mt-2 text-sm leading-6 text-secondary-foreground/70">
                Complete {sessionsNeeded} more{" "}
                {sessionsNeeded === 1 ? "session" : "sessions"} to
                appear on the public leaderboard.
              </p>
            </>
          )}

          <Button
            className="mt-7 w-full"
            variant="secondary"
            render={<Link href="/leaderboard" />}
          >
            View leaderboard
            <ArrowRightIcon data-icon="inline-end" />
          </Button>
        </aside>
      </section>
    </main>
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
      className={cn(
        "py-7 sm:px-7 sm:py-8",
        bordered && "border-y border-foreground/15 sm:border-x sm:border-y-0",
      )}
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

function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
  }).format(date)
}

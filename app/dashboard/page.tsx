import Link from "next/link"
import { ArrowRightIcon, PlusIcon, TrophyIcon } from "lucide-react"

import {
  DashboardMetrics,
  SessionTable,
} from "@/components/session-table"
import { Button } from "@/components/ui/button"
import { requirePrismaClient } from "@/lib/prisma"
import { requireSession } from "@/lib/session"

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
        source: true,
        createdAt: true,
      },
    }),
    // Lightweight fetch to compute leaderboard rank without duplicating the full logic
    prisma.quizSession.findMany({
      where: { userId: { not: null } },
      select: { userId: true, score: true, questionCount: true },
    }),
  ])

  const firstName = session.user.name.split(/\s+/).filter(Boolean)[0] ?? "there"
  const initialData = {
    sessions: recentSessions.map((quiz) => ({
      ...quiz,
      source: quiz.source === "gemini" ? ("gemini" as const) : ("demo" as const),
      createdAt: quiz.createdAt.toISOString(),
    })),
    summary: {
      sessionCount: summary._count.id,
      totalCorrect: summary._sum.score ?? 0,
      totalQuestions: summary._sum.questionCount ?? 0,
    },
  }

  // Compute leaderboard rank (same logic as leaderboard page, min 3 sessions)
  const byUser = new Map<string, { score: number; questions: number; count: number }>()
  for (const s of allSessions) {
    if (!s.userId) continue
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

      <DashboardMetrics initialData={initialData} />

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

          <div className="mt-8">
            <SessionTable initialData={initialData} mode="recent" />
          </div>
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

import Link from "next/link"
import { Suspense } from "react"
import { ArrowRightIcon, TrophyIcon } from "lucide-react"

import { KeenMark } from "@/components/keen-mark"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { LeaderboardFilters } from "@/components/leaderboard-filters"
import { getPrismaClient } from "@/lib/prisma"
import { getCurrentSession } from "@/lib/session"
import { subjects } from "@/lib/quiz"
import { cn } from "@/lib/utils"

// Minimum sessions required to appear on the board
const MIN_SESSIONS = 3

export type LeaderboardSubject = (typeof subjects)[number] | "All"
export type LeaderboardTimeframe = "all" | "week" | "month"

type PageProps = {
  searchParams: Promise<{
    subject?: string
    timeframe?: string
  }>
}

export default async function LeaderboardPage({ searchParams }: PageProps) {
  const { subject: subjectParam, timeframe: timeframeParam } =
    await searchParams

  const activeSubject: LeaderboardSubject =
    subjects.find((s) => s === subjectParam) ?? "All"
  const activeTimeframe: LeaderboardTimeframe =
    timeframeParam === "week" || timeframeParam === "month"
      ? timeframeParam
      : "all"

  const [currentSession, prisma] = await Promise.all([
    getCurrentSession(),
    Promise.resolve(getPrismaClient()),
  ])

  const currentUserId = currentSession?.user.id ?? null

  const rows = prisma ? await fetchLeaderboard(prisma, activeSubject, activeTimeframe) : []

  // Determine the current user's rank (null if not on board)
  const currentUserRank =
    currentUserId !== null
      ? (rows.findIndex((r) => r.userId === currentUserId) + 1 || null)
      : null

  return (
    <div className="min-h-screen bg-background">
      {/* ── Header ── */}
      <header className="sticky top-0 z-40 border-b border-foreground/10 bg-background/95 backdrop-blur-md">
        <div className="mx-auto flex h-18 max-w-[90rem] items-center justify-between px-5 sm:px-8 lg:px-12">
          <Link href={currentUserId ? "/dashboard" : "/"}>
            <KeenMark />
          </Link>
          <nav className="flex items-center gap-1" aria-label="Account">
            {currentUserId ? (
              <Button render={<Link href="/dashboard" />}>
                Dashboard
                <ArrowRightIcon data-icon="inline-end" />
              </Button>
            ) : (
              <>
                <Button variant="ghost" render={<Link href="/sign-in" />}>
                  Sign in
                </Button>
                <Button render={<Link href="/sign-up" />}>
                  Start a quiz
                  <ArrowRightIcon data-icon="inline-end" />
                </Button>
              </>
            )}
          </nav>
        </div>
      </header>

      <main
        id="main-content"
        className="mx-auto w-full max-w-[90rem] px-5 py-10 sm:px-8 lg:px-12 lg:py-14"
      >
        {/* ── Page header ── */}
        <section className="grid gap-8 border-b border-foreground/15 pb-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <div>
            <p className="text-sm font-medium text-muted-foreground">
              Community rankings
            </p>
            <h1 className="mt-3 font-heading text-5xl font-medium tracking-[-0.045em] sm:text-6xl">
              Leaderboard
            </h1>
            <p className="mt-4 max-w-xl leading-7 text-muted-foreground">
              Rankings are based on average accuracy across all sessions.
              Minimum {MIN_SESSIONS} completed sessions to appear.
            </p>
          </div>

          {/* Current user's standing pill */}
          {currentUserRank !== null && (
            <div className="h-fit bg-secondary px-6 py-5 text-center">
              <p className="text-xs font-medium text-secondary-foreground/65">
                Your rank
              </p>
              <p className="mt-2 font-heading text-5xl font-medium tabular-nums tracking-[-0.05em]">
                #{currentUserRank}
              </p>
            </div>
          )}
        </section>

        {/* ── Filters (client component) ── */}
        <Suspense fallback={<div className="mt-8 h-16 animate-pulse bg-muted/40" />}>
          <LeaderboardFilters
            subjects={["All", ...subjects]}
            activeSubject={activeSubject}
            activeTimeframe={activeTimeframe}
          />
        </Suspense>

        {/* ── Table ── */}
        <section className="mt-8">
          <div className="mb-5 flex items-baseline justify-between gap-4">
            <h2 className="text-lg font-semibold">
              {activeSubject === "All" ? "All subjects" : activeSubject}
            </h2>
            <p className="text-sm text-muted-foreground">
              {rows.length} {rows.length === 1 ? "player" : "players"}
            </p>
          </div>

          {rows.length === 0 ? (
            <div className="flex min-h-72 flex-col items-center justify-center gap-4 border border-dashed border-foreground/20">
              <TrophyIcon className="size-8 text-muted-foreground/40" aria-hidden="true" />
              <p className="text-sm text-muted-foreground">
                No players qualify yet for this filter.
              </p>
              <Button render={<Link href={currentUserId ? "/dashboard/quiz" : "/sign-up"} />}>
                {currentUserId ? "Take a quiz" : "Join Keen"}
                <ArrowRightIcon data-icon="inline-end" />
              </Button>
            </div>
          ) : (
            <div className="surface-shadow bg-card px-1 sm:px-4">
              <Table className="tabular-nums">
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-14">Rank</TableHead>
                    <TableHead>Player</TableHead>
                    <TableHead className="text-right">Accuracy</TableHead>
                    <TableHead className="text-right">Sessions</TableHead>
                    <TableHead className="text-right">Questions</TableHead>
                    <TableHead className="text-right">Best subject</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((row, index) => {
                    const rank = index + 1
                    const isCurrentUser = row.userId === currentUserId

                    return (
                      <TableRow
                        key={row.userId}
                        className={cn(
                          "h-16",
                          isCurrentUser && "bg-secondary/60 font-medium",
                        )}
                      >
                        {/* Rank */}
                        <TableCell>
                          <span
                            className={cn(
                              "inline-flex size-8 items-center justify-center text-sm font-semibold",
                              rank === 1 && "bg-[#C9A84C] text-white",
                              rank === 2 && "bg-[#9BA4A8] text-white",
                              rank === 3 && "bg-[#A0714F] text-white",
                              rank > 3 && "text-muted-foreground",
                            )}
                          >
                            {rank}
                          </span>
                        </TableCell>

                        {/* Name */}
                        <TableCell>
                          <span className="flex items-center gap-2">
                            {row.name}
                            {isCurrentUser && (
                              <Badge variant="outline" className="text-[0.65rem]">
                                You
                              </Badge>
                            )}
                          </span>
                        </TableCell>

                        {/* Accuracy */}
                        <TableCell className="text-right">
                          <span className="font-heading text-xl font-medium tracking-[-0.03em]">
                            {row.accuracy}
                            <span className="text-sm text-muted-foreground">%</span>
                          </span>
                        </TableCell>

                        {/* Sessions */}
                        <TableCell className="text-right text-muted-foreground">
                          {row.sessions}
                        </TableCell>

                        {/* Questions answered */}
                        <TableCell className="text-right text-muted-foreground">
                          {row.totalQuestions}
                        </TableCell>

                        {/* Best subject */}
                        <TableCell className="text-right">
                          <Badge variant="outline">{row.bestSubject}</Badge>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </section>

        {/* ── Bottom CTA for guests ── */}
        {!currentUserId && (
          <section className="mt-14 border-t border-foreground/15 pt-12">
            <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
              <div>
                <h2 className="font-heading text-4xl font-medium tracking-[-0.04em]">
                  Want to appear here?
                </h2>
                <p className="mt-3 max-w-xl leading-7 text-muted-foreground">
                  Create a free account, complete at least {MIN_SESSIONS} quizzes, and
                  your accuracy will show up on the board.
                </p>
              </div>
              <Button size="lg" className="w-fit" render={<Link href="/sign-up" />}>
                Start learning
                <ArrowRightIcon data-icon="inline-end" />
              </Button>
            </div>
          </section>
        )}
      </main>
    </div>
  )
}

// ── Data layer ─────────────────────────────────────────────────────────────

type LeaderboardRow = {
  userId: string
  name: string
  accuracy: number
  sessions: number
  totalQuestions: number
  bestSubject: string
}

async function fetchLeaderboard(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  prisma: any,
  subject: LeaderboardSubject,
  timeframe: LeaderboardTimeframe,
): Promise<LeaderboardRow[]> {
  const since = timeframeSince(timeframe)

  // 1. Fetch all qualifying sessions (userId must exist)
  const sessions = await prisma.quizSession.findMany({
    where: {
      userId: { not: null },
      ...(subject !== "All" ? { subject } : {}),
      ...(since ? { createdAt: { gte: since } } : {}),
    },
    select: {
      userId: true,
      score: true,
      questionCount: true,
      subject: true,
    },
  }) as Array<{ userId: string; score: number; questionCount: number; subject: string }>

  if (sessions.length === 0) return []

  // 2. Aggregate per user in JS (avoids Prisma groupBy relation limitation)
  const byUser = new Map<
    string,
    { totalScore: number; totalQuestions: number; sessions: number; subjectCount: Map<string, number> }
  >()

  for (const s of sessions) {
    const existing = byUser.get(s.userId)
    if (existing) {
      existing.totalScore += s.score
      existing.totalQuestions += s.questionCount
      existing.sessions += 1
      existing.subjectCount.set(
        s.subject,
        (existing.subjectCount.get(s.subject) ?? 0) + 1,
      )
    } else {
      byUser.set(s.userId, {
        totalScore: s.score,
        totalQuestions: s.questionCount,
        sessions: 1,
        subjectCount: new Map([[s.subject, 1]]),
      })
    }
  }

  // 3. Filter out users with fewer than MIN_SESSIONS
  const qualifiedIds = [...byUser.entries()]
    .filter(([, v]) => v.sessions >= MIN_SESSIONS)
    .map(([id]) => id)

  if (qualifiedIds.length === 0) return []

  // 4. Fetch user names for qualified ids
  const users = await prisma.user.findMany({
    where: { id: { in: qualifiedIds } },
    select: { id: true, name: true },
  }) as Array<{ id: string; name: string }>

  const userMap = new Map(users.map((u) => [u.id, u.name]))

  // 5. Build and sort rows
  const rows: LeaderboardRow[] = qualifiedIds
    .map((userId) => {
      const agg = byUser.get(userId)!
      const accuracy =
        agg.totalQuestions === 0
          ? 0
          : Math.round((agg.totalScore / agg.totalQuestions) * 100)

      // Best subject = most-attempted subject
      let bestSubject = "—"
      let bestCount = 0
      for (const [subj, count] of agg.subjectCount) {
        if (count > bestCount) {
          bestCount = count
          bestSubject = subj
        }
      }

      return {
        userId,
        name: userMap.get(userId) ?? "Unknown",
        accuracy,
        sessions: agg.sessions,
        totalQuestions: agg.totalQuestions,
        bestSubject,
      }
    })
    // Sort: highest accuracy first; ties broken by most sessions
    .sort((a, b) => b.accuracy - a.accuracy || b.sessions - a.sessions)

  return rows
}

function timeframeSince(timeframe: LeaderboardTimeframe): Date | null {
  if (timeframe === "all") return null
  const now = new Date()
  if (timeframe === "week") {
    now.setDate(now.getDate() - 7)
  } else {
    now.setMonth(now.getMonth() - 1)
  }
  return now
}

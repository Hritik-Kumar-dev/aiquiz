import Link from "next/link"
import { Suspense } from "react"
import { ArrowRightIcon, CrownIcon, TrophyIcon } from "lucide-react"

import { KeenMark } from "@/components/keen-mark"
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
import { Skeleton } from "@/components/ui/skeleton"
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
  const podium = [rows[1], rows[0], rows[2]].filter(
    (row): row is LeaderboardRow => row !== undefined,
  )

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
        <section className="relative isolate overflow-hidden border-b border-foreground/15 bg-foreground px-6 py-10 text-background sm:px-10 sm:py-14">
          <div className="pointer-events-none absolute -top-24 right-0 font-heading text-[16rem] leading-none text-background/4">
            01
          </div>
          <div className="relative grid gap-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
            <div>
              <p className="text-sm font-medium text-background/60">
                Keen community / live standings
              </p>
              <h1 className="mt-4 max-w-[10ch] font-heading text-6xl leading-[0.88] font-medium tracking-[-0.055em] text-balance sm:text-8xl">
                Accuracy earns the top spot.
              </h1>
              <p className="mt-6 max-w-xl leading-7 text-background/65">
                Every answer counts. Rankings use average accuracy and require
                at least {MIN_SESSIONS} completed sessions.
              </p>
            </div>

            <div className="grid min-w-56 grid-cols-2 border border-background/20">
              <div className="border-r border-background/20 p-5">
                <p className="text-xs text-background/55">Qualified</p>
                <p className="mt-2 font-heading text-4xl tabular-nums">
                  {rows.length}
                </p>
              </div>
              <div className="p-5">
                <p className="text-xs text-background/55">Your rank</p>
                <p className="mt-2 font-heading text-4xl tabular-nums">
                  {currentUserRank === null ? "—" : `#${currentUserRank}`}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ── Filters (client component) ── */}
        <Suspense fallback={<Skeleton className="mt-8 h-16" />}>
          <LeaderboardFilters
            subjects={["All", ...subjects]}
            activeSubject={activeSubject}
            activeTimeframe={activeTimeframe}
          />
        </Suspense>

        {podium.length > 0 && (
          <section className="mt-10 border-y border-foreground/15">
            <div className="grid lg:grid-cols-3">
              {podium.map((row) => {
                const rank =
                  rows.findIndex((item) => item.userId === row.userId) + 1
                const isWinner = rank === 1
                const isCurrentUser = row.userId === currentUserId
                return (
                  <article
                    key={row.userId}
                    className={cn(
                      "relative min-h-64 border-b border-foreground/15 p-7 lg:border-r lg:border-b-0 lg:last:border-r-0",
                      isWinner && "bg-secondary lg:-mt-5 lg:min-h-69",
                    )}
                  >
                    <div className="flex items-start justify-between gap-5">
                      <span className="font-heading text-6xl leading-none text-foreground/20 tabular-nums">
                        {String(rank).padStart(2, "0")}
                      </span>
                      {isWinner && <CrownIcon className="size-7" aria-hidden="true" />}
                    </div>
                    <div className="mt-9">
                      <div className="flex items-center gap-2">
                        <h2 className="truncate text-xl font-semibold">{row.name}</h2>
                        {isCurrentUser && <Badge variant="outline">You</Badge>}
                      </div>
                      <p className="mt-3 font-heading text-5xl font-medium tracking-[-0.05em] tabular-nums">
                        {row.accuracy}
                        <span className="text-xl text-muted-foreground">%</span>
                      </p>
                      <p className="mt-4 text-sm text-muted-foreground">
                        {row.sessions} sessions · {row.totalQuestions} questions ·{" "}
                        {row.bestSubject}
                      </p>
                    </div>
                  </article>
                )
              })}
            </div>
          </section>
        )}

        <section className="mt-8">
          <div className="mb-5 flex items-baseline justify-between gap-4">
            <h2 className="text-lg font-semibold">
              Full standings ·{" "}
              {activeSubject === "All" ? "all subjects" : activeSubject}
            </h2>
            <p className="text-sm text-muted-foreground">
              {rows.length} {rows.length === 1 ? "player" : "players"}
            </p>
          </div>

          {rows.length === 0 ? (
            <Empty className="min-h-72 border border-dashed border-foreground/20 bg-transparent">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <TrophyIcon />
                </EmptyMedia>
                <EmptyTitle>No qualifying players yet</EmptyTitle>
                <EmptyDescription>
                  Complete three sessions to establish a place in these
                  standings.
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Button
                  render={
                    <Link
                      href={currentUserId ? "/dashboard/quiz" : "/sign-up"}
                    />
                  }
                >
                  {currentUserId ? "Take a quiz" : "Join Keen"}
                  <ArrowRightIcon data-icon="inline-end" />
                </Button>
              </EmptyContent>
            </Empty>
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
  prisma: NonNullable<ReturnType<typeof getPrismaClient>>,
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
  })

  if (sessions.length === 0) return []

  // 2. Aggregate per user in JS (avoids Prisma groupBy relation limitation)
  const byUser = new Map<
    string,
    { totalScore: number; totalQuestions: number; sessions: number; subjectCount: Map<string, number> }
  >()

  for (const s of sessions) {
    if (!s.userId) continue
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
  })

  const userMap = new Map(users.map((u) => [u.id, u.name]))

  // 5. Build and sort rows
  const rows: LeaderboardRow[] = []
  for (const userId of qualifiedIds) {
    const agg = byUser.get(userId)
    if (!agg) continue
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

    rows.push({
      userId,
      name: userMap.get(userId) ?? "Unknown",
      accuracy,
      sessions: agg.sessions,
      totalQuestions: agg.totalQuestions,
      bestSubject,
    })
  }
  rows.sort((a, b) => b.accuracy - a.accuracy || b.sessions - a.sessions)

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

import Link from "next/link"
import {
  ArrowRightIcon,
  BrainCircuitIcon,
  ChartNoAxesColumnIncreasingIcon,
  CircleCheckBigIcon,
  HistoryIcon,
  PlusIcon,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Progress } from "@/components/ui/progress"
import { requirePrismaClient } from "@/lib/prisma"
import { requireSession } from "@/lib/session"
import { cn } from "@/lib/utils"

export default async function DashboardPage() {
  const session = await requireSession()
  const prisma = requirePrismaClient()

  const [summary, recentSessions] = await Promise.all([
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
  ])

  const totalQuestions = summary._sum.questionCount ?? 0
  const totalCorrect = summary._sum.score ?? 0
  const averageScore =
    totalQuestions === 0 ? 0 : Math.round((totalCorrect / totalQuestions) * 100)
  const firstName = session.user.name.split(/\s+/).filter(Boolean)[0] ?? "there"

  return (
    <main className="mx-auto w-full max-w-7xl px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
      <div className="flex flex-col gap-8">
        <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold tracking-[0.17em] text-muted-foreground uppercase">
              Your learning space
            </p>
            <h1 className="mt-2 font-heading text-4xl font-semibold tracking-[-0.045em] sm:text-5xl">
              Good to see you, {firstName}.
            </h1>
            <p className="mt-3 max-w-2xl text-muted-foreground">
              Pick up where you left off or start a fresh five-minute check.
            </p>
          </div>
          <Button
            size="lg"
            className="h-11 rounded-xl"
            render={<Link href="/dashboard/quiz" />}
          >
            New quiz
            <PlusIcon data-icon="inline-end" />
          </Button>
        </section>

        <section className="grid gap-4 md:grid-cols-3">
          <MetricCard
            icon={<BrainCircuitIcon aria-hidden="true" />}
            label="Quizzes completed"
            value={`${summary._count.id}`}
            helper="Every session builds your signal."
          />
          <MetricCard
            icon={<ChartNoAxesColumnIncreasingIcon aria-hidden="true" />}
            label="Average mastery"
            value={`${averageScore}%`}
            helper="Across all answered questions."
          />
          <MetricCard
            icon={<CircleCheckBigIcon aria-hidden="true" />}
            label="Questions answered"
            value={`${totalQuestions}`}
            helper={`${totalCorrect} answered correctly.`}
          />
        </section>

        <section className="grid gap-4 lg:grid-cols-[1.45fr_0.55fr]">
          <Card className="rounded-3xl [--card-spacing:--spacing(6)]">
            <CardHeader>
              <CardTitle className="font-heading text-2xl font-semibold tracking-[-0.03em]">
                Recent sessions
              </CardTitle>
              <CardDescription>
                Your latest quiz results and focus areas.
              </CardDescription>
              <CardAction>
                <Button
                  variant="ghost"
                  size="sm"
                  render={<Link href="/dashboard/history" />}
                >
                  View all
                  <ArrowRightIcon data-icon="inline-end" />
                </Button>
              </CardAction>
            </CardHeader>
            <CardContent>
              {recentSessions.length === 0 ? (
                <Empty className="min-h-64 border">
                  <EmptyHeader>
                    <EmptyMedia variant="icon">
                      <HistoryIcon />
                    </EmptyMedia>
                    <EmptyTitle>No sessions yet</EmptyTitle>
                    <EmptyDescription>
                      Your completed quizzes will appear here with scores and
                      topics.
                    </EmptyDescription>
                  </EmptyHeader>
                  <EmptyContent>
                    <Button render={<Link href="/dashboard/quiz" />}>
                      Create your first quiz
                    </Button>
                  </EmptyContent>
                </Empty>
              ) : (
                <div className="flex flex-col">
                  {recentSessions.map((quiz, index) => {
                    const percentage = Math.round(
                      (quiz.score / quiz.questionCount) * 100,
                    )
                    return (
                      <div
                        key={quiz.id}
                        className={cn(
                          "flex items-center gap-4 py-4",
                          index !== recentSessions.length - 1 &&
                            "border-b border-border",
                        )}
                      >
                        <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-secondary font-heading text-lg font-semibold text-secondary-foreground">
                          {percentage}%
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-semibold">{quiz.topic}</p>
                          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                            <span>{quiz.subject}</span>
                            <span aria-hidden="true">·</span>
                            <span>{quiz.difficulty}</span>
                            <span aria-hidden="true">·</span>
                            <span>{formatDate(quiz.createdAt)}</span>
                          </div>
                        </div>
                        <Badge variant="outline">
                          {quiz.score}/{quiz.questionCount}
                        </Badge>
                      </div>
                    )
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="rounded-3xl bg-foreground text-background [--card-spacing:--spacing(6)]">
            <CardHeader>
              <CardTitle className="font-heading text-2xl font-semibold tracking-[-0.03em] text-background">
                Today’s target
              </CardTitle>
              <CardDescription className="text-background/60">
                One short session keeps your practice rhythm alive.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-end justify-between">
                <p className="font-heading text-5xl font-semibold">0/1</p>
                <Badge className="bg-accent text-accent-foreground hover:bg-accent">
                  5 min
                </Badge>
              </div>
              <Progress value={0} className="mt-5 [&_[data-slot=progress-track]]:bg-background/15 [&_[data-slot=progress-indicator]]:bg-accent" />
              <p className="mt-5 text-sm leading-6 text-background/60">
                Choose any topic. Keen will adapt the difficulty and give you a
                clear review plan.
              </p>
              <Button
                variant="secondary"
                className="mt-6 w-full"
                render={<Link href="/dashboard/quiz" />}
              >
                Start today’s quiz
                <ArrowRightIcon data-icon="inline-end" />
              </Button>
            </CardContent>
          </Card>
        </section>
      </div>
    </main>
  )
}

function MetricCard({
  icon,
  label,
  value,
  helper,
}: {
  icon: React.ReactNode
  label: string
  value: string
  helper: string
}) {
  return (
    <Card className="rounded-2xl [--card-spacing:--spacing(5)]">
      <CardHeader>
        <span className="grid size-10 place-items-center rounded-xl bg-secondary text-secondary-foreground">
          {icon}
        </span>
        <CardDescription className="mt-3">{label}</CardDescription>
        <CardAction>
          <Badge variant="outline">All time</Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <p className="font-heading text-4xl font-semibold tracking-[-0.04em]">
          {value}
        </p>
        <p className="mt-2 text-xs text-muted-foreground">{helper}</p>
      </CardContent>
    </Card>
  )
}

function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
  }).format(date)
}

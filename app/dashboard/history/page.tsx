import Link from "next/link"
import { PlusIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { SessionTable } from "@/components/session-table"
import { requirePrismaClient } from "@/lib/prisma"
import { requireSession } from "@/lib/session"

export default async function HistoryPage() {
  const session = await requireSession()
  const prisma = requirePrismaClient()
  const sessions = await prisma.quizSession.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    take: 50,
    select: {
      id: true,
      subject: true,
      topic: true,
      difficulty: true,
      score: true,
      questionCount: true,
      source: true,
      createdAt: true,
    },
  })
  const summary = await prisma.quizSession.aggregate({
    where: { userId: session.user.id },
    _count: { id: true },
    _sum: { score: true, questionCount: true },
  })
  const initialData = {
    sessions: sessions.map((quiz) => ({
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

  return (
    <main className="mx-auto w-full max-w-[90rem] px-5 py-10 sm:px-8 lg:px-12 lg:py-14">
      <div className="flex flex-col gap-10">
        <section className="flex flex-col justify-between gap-5 border-b border-foreground/15 pb-10 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-medium text-muted-foreground">
              Your archive
            </p>
            <h1 className="mt-3 font-heading text-5xl font-medium tracking-[-0.045em] sm:text-6xl">
              Learning history
            </h1>
            <p className="mt-4 max-w-xl leading-7 text-muted-foreground">
              Review your topics, difficulty, and scores over time.
            </p>
          </div>
          <Button render={<Link href="/dashboard/quiz" />}>
            New quiz
            <PlusIcon data-icon="inline-end" />
          </Button>
        </section>

        <section>
          <div className="mb-5 flex items-baseline justify-between gap-4">
            <h2 className="text-lg font-semibold">Completed sessions</h2>
            <p className="text-sm text-muted-foreground">
              Most recent first
            </p>
          </div>
          <SessionTable initialData={initialData} mode="history" />
        </section>
      </div>
    </main>
  )
}

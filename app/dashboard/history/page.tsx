import Link from "next/link"
import { ArrowRightIcon, HistoryIcon, PlusIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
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
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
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
              Latest {Math.min(sessions.length, 50)}
            </p>
          </div>
          <div className="surface-shadow bg-card px-1 sm:px-4">
            {sessions.length === 0 ? (
              <Empty className="min-h-80 bg-transparent">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <HistoryIcon />
                  </EmptyMedia>
                  <EmptyTitle>No quiz history yet</EmptyTitle>
                  <EmptyDescription>
                    Finish a quiz and its score will be saved here.
                  </EmptyDescription>
                </EmptyHeader>
                <EmptyContent>
                  <Button render={<Link href="/dashboard/quiz" />}>
                    Start your first quiz
                  </Button>
                </EmptyContent>
              </Empty>
            ) : (
              <Table className="tabular-nums">
                <TableHeader>
                  <TableRow>
                    <TableHead>Topic</TableHead>
                    <TableHead>Subject</TableHead>
                    <TableHead>Difficulty</TableHead>
                    <TableHead>Source</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-right">Score</TableHead>
                    <TableHead className="text-right">
                      <span className="sr-only">Review</span>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sessions.map((quiz) => (
                    <TableRow key={quiz.id} className="h-16">
                      <TableCell className="max-w-72 truncate font-semibold">
                        {quiz.topic}
                      </TableCell>
                      <TableCell>{quiz.subject}</TableCell>
                      <TableCell>{quiz.difficulty}</TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {quiz.source === "gemini" ? "Gemini" : "Demo"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {formatFullDate(quiz.createdAt)}
                      </TableCell>
                      <TableCell className="text-right font-semibold">
                        {quiz.score}/{quiz.questionCount}
                      </TableCell>
                      <TableCell className="text-right">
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
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        </section>
      </div>
    </main>
  )
}

function formatFullDate(date: Date): string {
  return new Intl.DateTimeFormat("en", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date)
}

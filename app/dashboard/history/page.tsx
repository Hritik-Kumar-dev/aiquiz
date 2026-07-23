import Link from "next/link"
import { HistoryIcon, PlusIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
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
    <main className="mx-auto w-full max-w-7xl px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
      <div className="flex flex-col gap-8">
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold tracking-[0.17em] text-muted-foreground uppercase">
              Quiz archive
            </p>
            <h1 className="mt-2 font-heading text-4xl font-semibold tracking-[-0.045em]">
              Learning history
            </h1>
            <p className="mt-3 text-muted-foreground">
              Review your topics, difficulty, and scores over time.
            </p>
          </div>
          <Button render={<Link href="/dashboard/quiz" />}>
            New quiz
            <PlusIcon data-icon="inline-end" />
          </Button>
        </section>

        <Card className="rounded-3xl [--card-spacing:--spacing(6)]">
          <CardHeader>
            <CardTitle>Completed sessions</CardTitle>
            <CardDescription>
              Showing your latest {Math.min(sessions.length, 50)} sessions.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {sessions.length === 0 ? (
              <Empty className="min-h-80 border">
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
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Topic</TableHead>
                    <TableHead>Subject</TableHead>
                    <TableHead>Difficulty</TableHead>
                    <TableHead>Source</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-right">Score</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sessions.map((quiz) => (
                    <TableRow key={quiz.id}>
                      <TableCell className="max-w-72 truncate font-medium">
                        {quiz.topic}
                      </TableCell>
                      <TableCell>{quiz.subject}</TableCell>
                      <TableCell>{quiz.difficulty}</TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {quiz.source === "gemini" ? "Gemini" : "Demo"}
                        </Badge>
                      </TableCell>
                      <TableCell>{formatFullDate(quiz.createdAt)}</TableCell>
                      <TableCell className="text-right font-semibold">
                        {quiz.score}/{quiz.questionCount}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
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

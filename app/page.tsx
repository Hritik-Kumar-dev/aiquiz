import Link from "next/link"
import { redirect } from "next/navigation"
import {
  ArrowRightIcon,
  BookOpenCheckIcon,
  BrainCircuitIcon,
  ChartNoAxesColumnIncreasingIcon,
  SparklesIcon,
} from "lucide-react"

import { KeenMark } from "@/components/keen-mark"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { getCurrentSession } from "@/lib/session"

export default async function Home() {
  const session = await getCurrentSession()

  if (session) {
    redirect("/dashboard")
  }

  return (
    <main className="min-h-screen">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8 lg:px-12">
        <KeenMark />
        <div className="flex items-center gap-2">
          <Button variant="ghost" render={<Link href="/sign-in" />}>
            Sign in
          </Button>
          <Button render={<Link href="/sign-up" />}>
            Get started
            <ArrowRightIcon data-icon="inline-end" />
          </Button>
        </div>
      </header>

      <section className="mx-auto grid min-h-[calc(100vh-80px)] max-w-7xl items-center gap-12 px-5 py-16 sm:px-8 lg:grid-cols-[1.1fr_0.9fr] lg:px-12">
        <div className="animate-rise max-w-3xl">
          <Badge className="mb-7 bg-accent text-accent-foreground hover:bg-accent">
            <SparklesIcon data-icon="inline-start" />
            Gemini-powered adaptive practice
          </Badge>
          <h1 className="font-heading text-6xl leading-[0.92] font-semibold tracking-[-0.06em] sm:text-7xl lg:text-8xl">
            Know what to
            <br />
            learn <em className="font-normal text-muted-foreground">next.</em>
          </h1>
          <p className="mt-8 max-w-2xl text-lg leading-8 text-muted-foreground">
            Focused quizzes, explanations that actually teach, and a dashboard
            that turns every result into a clearer next step.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Button
              size="lg"
              className="h-12 rounded-xl px-5"
              render={<Link href="/sign-up" />}
            >
              Start learning free
              <ArrowRightIcon data-icon="inline-end" />
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="h-12 rounded-xl px-5"
              render={<Link href="/sign-in" />}
            >
              I have an account
            </Button>
          </div>
        </div>

        <div className="paper-shadow animate-rise overflow-hidden rounded-3xl border border-border bg-card">
          <div className="border-b border-border p-6 sm:p-8">
            <p className="text-xs font-bold tracking-[0.17em] text-muted-foreground uppercase">
              A complete learning loop
            </p>
            <h2 className="mt-3 font-heading text-3xl font-semibold tracking-[-0.04em]">
              Less guessing. More progress.
            </h2>
          </div>
          <div className="flex flex-col">
            <FeatureRow
              number="01"
              icon={<BrainCircuitIcon aria-hidden="true" />}
              title="Generate"
              description="Choose a topic and let Gemini build a precise quiz."
            />
            <FeatureRow
              number="02"
              icon={<BookOpenCheckIcon aria-hidden="true" />}
              title="Understand"
              description="Get concise explanations for every missed concept."
            />
            <FeatureRow
              number="03"
              icon={<ChartNoAxesColumnIncreasingIcon aria-hidden="true" />}
              title="Improve"
              description="Track scores and return to your weakest areas."
              last
            />
          </div>
        </div>
      </section>
    </main>
  )
}

function FeatureRow({
  number,
  icon,
  title,
  description,
  last = false,
}: {
  number: string
  icon: React.ReactNode
  title: string
  description: string
  last?: boolean
}) {
  return (
    <div className={last ? "p-6 sm:p-8" : "border-b border-border p-6 sm:p-8"}>
      <div className="flex items-start gap-5">
        <span className="font-heading text-sm text-muted-foreground">{number}</span>
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-secondary text-secondary-foreground">
          {icon}
        </span>
        <div>
          <h3 className="font-heading text-xl font-semibold">{title}</h3>
          <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
            {description}
          </p>
        </div>
      </div>
    </div>
  )
}

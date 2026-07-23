import Link from "next/link"
import { redirect } from "next/navigation"
import { ArrowRightIcon, CheckIcon } from "lucide-react"

import { KeenMark } from "@/components/keen-mark"
import { Button } from "@/components/ui/button"
import { getCurrentSession } from "@/lib/session"

export default async function Home() {
  const session = await getCurrentSession()

  if (session) {
    redirect("/dashboard")
  }

  return (
    <main className="min-h-screen overflow-hidden">
      <header className="border-b border-foreground/10">
        <div className="mx-auto flex h-18 max-w-[90rem] items-center justify-between px-5 sm:px-8 lg:px-12">
          <KeenMark />
          <nav className="flex items-center gap-1" aria-label="Account">
            <Button variant="ghost" render={<Link href="/sign-in" />}>
              Sign in
            </Button>
            <Button render={<Link href="/sign-up" />}>
              Start a quiz
              <ArrowRightIcon data-icon="inline-end" />
            </Button>
          </nav>
        </div>
      </header>

      <section className="editorial-grid relative border-b border-foreground/10">
        <div className="absolute inset-0 bg-[linear-gradient(90deg,var(--background)_0%,transparent_38%,transparent_72%,var(--background)_100%)]" />
        <div className="relative mx-auto grid min-h-[calc(100dvh-4.5rem)] max-w-[90rem] items-center gap-16 px-5 py-20 sm:px-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(23rem,0.85fr)] lg:px-12 lg:py-24">
          <div className="max-w-[52rem]">
            <div className="animate-rise flex items-center gap-3 text-sm font-medium text-muted-foreground">
              <span className="h-px w-10 bg-foreground/35" />
              Focused practice for busy students
            </div>
            <h1 className="animate-rise mt-8 max-w-[13ch] font-heading text-[clamp(4rem,8vw,8.25rem)] leading-[0.84] font-medium tracking-[-0.065em]">
              Find the gap.
              <span className="block italic text-muted-foreground">
                Fix it fast.
              </span>
            </h1>
            <p className="animate-rise mt-9 max-w-[38rem] text-lg leading-8 text-muted-foreground sm:text-xl">
              Build a short quiz around exactly what you are studying. Keen
              checks your understanding, explains the misses, and tells you
              what to revise next.
            </p>
            <div className="animate-rise mt-9 flex flex-wrap items-center gap-4">
              <Button
                size="lg"
                className="min-w-40"
                render={<Link href="/sign-up" />}
              >
                Start learning
                <ArrowRightIcon data-icon="inline-end" />
              </Button>
              <Link
                href="/sign-in"
                className="inline-flex min-h-11 items-center text-sm font-medium underline decoration-foreground/25 underline-offset-6 transition-[text-decoration-color] hover:decoration-foreground"
              >
                Continue where you left off
              </Link>
            </div>

            <dl className="mt-16 grid max-w-2xl grid-cols-3 border-y border-foreground/15">
              <ProcessStep number="01" label="Choose a topic" />
              <ProcessStep number="02" label="Answer with focus" bordered />
              <ProcessStep number="03" label="Leave with a plan" />
            </dl>
          </div>

          <SampleQuiz />
        </div>
      </section>

      <footer className="mx-auto flex max-w-[90rem] flex-col gap-3 px-5 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-12">
        <p>Short practice. Useful feedback. No noise.</p>
        <p>Built for classes, exams, and everything in between.</p>
      </footer>
    </main>
  )
}

function ProcessStep({
  number,
  label,
  bordered = false,
}: {
  number: string
  label: string
  bordered?: boolean
}) {
  return (
    <div
      className={
        bordered
          ? "border-x border-foreground/15 px-4 py-5 sm:px-6"
          : "px-1 py-5 sm:px-6"
      }
    >
      <dt className="text-xs tabular-nums text-muted-foreground">{number}</dt>
      <dd className="mt-2 text-sm font-medium">{label}</dd>
    </div>
  )
}

function SampleQuiz() {
  return (
    <aside className="animate-rise lg:pl-6" aria-label="Sample Keen quiz">
      <div className="surface-shadow relative bg-card p-6 sm:p-8 lg:rotate-[1.25deg]">
        <span className="absolute -top-3 right-8 bg-accent px-3 py-1 text-xs font-semibold">
          sample
        </span>
        <div className="flex items-start justify-between gap-5 border-b border-foreground/12 pb-6">
          <div>
            <p className="text-xs font-medium text-muted-foreground">
              Physics · Forces and motion
            </p>
            <p className="mt-2 text-sm font-semibold">Question 3 of 5</p>
          </div>
          <span className="text-sm tabular-nums text-muted-foreground">60%</span>
        </div>

        <div className="py-8">
          <p className="text-xs font-medium text-muted-foreground">
            Newton&apos;s laws
          </p>
          <h2 className="mt-3 max-w-[19ch] font-heading text-3xl leading-[1.08] font-medium tracking-[-0.035em] sm:text-4xl">
            What happens when the net force on an object is zero?
          </h2>
        </div>

        <div className="space-y-2.5">
          <SampleOption letter="A" text="It always stops moving" />
          <SampleOption
            letter="B"
            text="Its velocity stays constant"
            selected
          />
          <SampleOption letter="C" text="It accelerates steadily" />
        </div>

        <div className="mt-8 flex items-center justify-between border-t border-foreground/12 pt-5">
          <p className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
            <CheckIcon className="size-3.5" aria-hidden="true" />
            One decision at a time
          </p>
          <span className="h-1.5 w-24 overflow-hidden bg-muted">
            <span className="block h-full w-3/5 bg-accent" />
          </span>
        </div>
      </div>
    </aside>
  )
}

function SampleOption({
  letter,
  text,
  selected = false,
}: {
  letter: string
  text: string
  selected?: boolean
}) {
  return (
    <div
      className={
        selected
          ? "flex min-h-14 items-center gap-4 bg-secondary px-4"
          : "flex min-h-14 items-center gap-4 bg-muted/55 px-4"
      }
    >
      <span
        className={
          selected
            ? "grid size-7 place-items-center bg-foreground text-xs font-semibold text-background"
            : "grid size-7 place-items-center border border-foreground/15 text-xs font-semibold"
        }
      >
        {letter}
      </span>
      <span className="text-sm font-medium">{text}</span>
    </div>
  )
}

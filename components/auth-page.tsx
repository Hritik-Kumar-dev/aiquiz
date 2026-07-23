import Link from "next/link"
import { BookOpenIcon, SparklesIcon, TargetIcon } from "lucide-react"

import { AuthForm } from "@/components/auth-form"
import { KeenMark } from "@/components/keen-mark"

export function AuthPage({ mode }: { mode: "sign-in" | "sign-up" }) {
  return (
    <main className="grid min-h-screen lg:grid-cols-[0.9fr_1.1fr]">
      <section className="hidden flex-col justify-between border-r border-border bg-foreground p-12 text-background lg:flex">
        <Link href="/" className="w-fit [&_*]:text-background">
          <KeenMark />
        </Link>
        <div className="max-w-lg">
          <p className="text-xs font-bold tracking-[0.18em] text-background/55 uppercase">
            One focused step at a time
          </p>
          <h1 className="mt-5 font-heading text-6xl leading-[0.96] font-semibold tracking-[-0.055em]">
            Practice that pays attention.
          </h1>
          <p className="mt-7 max-w-md text-base leading-7 text-background/65">
            Keen adapts the quiz, explains the gaps, and keeps your next move
            clear.
          </p>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <AuthBenefit icon={<SparklesIcon aria-hidden="true" />} label="Gemini quizzes" />
          <AuthBenefit icon={<TargetIcon aria-hidden="true" />} label="Focused plans" />
          <AuthBenefit icon={<BookOpenIcon aria-hidden="true" />} label="Saved history" />
        </div>
      </section>

      <section className="flex flex-col">
        <div className="flex items-center justify-between px-5 py-5 sm:px-8">
          <Link href="/" className="lg:hidden">
            <KeenMark />
          </Link>
          <Link
            href="/"
            className="ml-auto text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            Back to home
          </Link>
        </div>
        <div className="flex flex-1 items-center justify-center px-5 py-10 sm:px-8">
          <AuthForm mode={mode} />
        </div>
      </section>
    </main>
  )
}

function AuthBenefit({
  icon,
  label,
}: {
  icon: React.ReactNode
  label: string
}) {
  return (
    <div className="border-t border-background/20 pt-4">
      <span className="text-accent">{icon}</span>
      <p className="mt-3 text-sm font-semibold">{label}</p>
    </div>
  )
}

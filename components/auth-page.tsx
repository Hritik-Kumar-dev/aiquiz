import Link from "next/link"

import { AuthForm } from "@/components/auth-form"
import { KeenMark } from "@/components/keen-mark"

export function AuthPage({ mode }: { mode: "sign-in" | "sign-up" }) {
  const isSignUp = mode === "sign-up"

  return (
    <main className="grid min-h-screen lg:grid-cols-[minmax(24rem,0.9fr)_minmax(30rem,1.1fr)]">
      <section className="relative hidden min-h-screen overflow-hidden bg-foreground p-12 text-background lg:flex lg:flex-col lg:justify-between xl:p-16">
        <div className="auth-grid-dark pointer-events-none absolute inset-0 opacity-40" />
        <div
          className="absolute top-0 right-0 h-40 w-3 bg-accent"
          aria-hidden="true"
        />
        <span
          className="absolute -right-8 bottom-16 font-heading text-[19rem] leading-none font-medium text-background/[0.035]"
          aria-hidden="true"
        >
          K
        </span>

        <Link href="/" className="relative w-fit">
          <KeenMark inverse />
        </Link>

        <div className="relative max-w-2xl">
          <p className="flex items-center gap-3 text-sm font-medium text-background/55">
            <span className="h-px w-10 bg-accent" />
            {isSignUp ? "Build your learning record" : "Return to your practice"}
          </p>
          <h2 className="mt-7 max-w-[10ch] font-heading text-6xl leading-[0.88] font-medium tracking-[-0.055em] xl:text-8xl">
            {isSignUp ? (
              <>
                Start with a topic.
                <span className="block italic text-background/55">
                  Leave with a plan.
                </span>
              </>
            ) : (
              <>
                Pick up where you stopped.
                <span className="block italic text-background/55">
                  Keep the signal clear.
                </span>
              </>
            )}
          </h2>
          <p className="mt-8 max-w-md text-base leading-7 text-background/60">
            Short assessments reveal more when every answer leads to a specific
            next step.
          </p>
        </div>

        <div className="relative max-w-2xl border-t border-background/20">
          <p className="py-4 text-xs font-medium tracking-[0.12em] text-background/45 uppercase">
            The Keen practice loop
          </p>
          <ol className="grid grid-cols-3 border-y border-background/20 text-sm">
            <AuthStep
              number="01"
              label="Set the focus"
              detail="One topic"
            />
            <AuthStep
              number="02"
              label="Check the signal"
              detail="5–30 questions"
              bordered
            />
            <AuthStep
              number="03"
              label="Revise precisely"
              detail="A clear plan"
            />
          </ol>
        </div>
      </section>

      <section className="flex min-h-screen flex-col">
        <div className="flex h-18 items-center justify-between border-b border-foreground/10 px-5 sm:px-8 lg:justify-end">
          <Link href="/" className="lg:hidden">
            <KeenMark />
          </Link>
          <Link
            href="/"
            className="inline-flex min-h-10 items-center text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Back to home
          </Link>
        </div>
        <div className="flex flex-1 items-center px-5 py-12 sm:px-10 lg:px-[clamp(3rem,8vw,8rem)]">
          <AuthForm mode={mode} />
        </div>
      </section>
    </main>
  )
}

function AuthStep({
  number,
  label,
  detail,
  bordered = false,
}: {
  number: string
  label: string
  detail: string
  bordered?: boolean
}) {
  return (
    <li
      className={
        bordered
          ? "border-x border-background/20 px-4 py-5"
          : "px-4 py-5"
      }
    >
      <span className="block text-xs tabular-nums text-accent">{number}</span>
      <span className="mt-3 block font-medium">{label}</span>
      <span className="mt-1 block text-xs text-background/45">{detail}</span>
    </li>
  )
}

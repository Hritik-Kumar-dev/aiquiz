import Link from "next/link"

import { AuthForm } from "@/components/auth-form"
import { KeenMark } from "@/components/keen-mark"

export function AuthPage({ mode }: { mode: "sign-in" | "sign-up" }) {
  return (
    <main className="grid min-h-screen lg:grid-cols-[minmax(22rem,0.82fr)_minmax(30rem,1.18fr)]">
      <section className="editorial-grid relative hidden overflow-hidden border-r border-foreground/12 lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-16">
        <div className="absolute inset-0 bg-[linear-gradient(135deg,var(--background)_8%,transparent_62%)]" />
        <Link href="/" className="relative w-fit">
          <KeenMark />
        </Link>

        <div className="relative max-w-xl">
          <p className="text-sm font-medium text-muted-foreground">
            Practice with direction
          </p>
          <h2 className="mt-5 max-w-[9ch] font-heading text-6xl leading-[0.9] font-medium tracking-[-0.05em] xl:text-7xl">
            See the gap.
            <span className="block italic text-muted-foreground">
              Know the next step.
            </span>
          </h2>
        </div>

        <ol className="relative grid grid-cols-3 border-y border-foreground/15 text-sm">
          <AuthStep number="01" label="Set a topic" />
          <AuthStep number="02" label="Take the quiz" bordered />
          <AuthStep number="03" label="Review the plan" />
        </ol>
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
  bordered = false,
}: {
  number: string
  label: string
  bordered?: boolean
}) {
  return (
    <li
      className={
        bordered
          ? "border-x border-foreground/15 px-4 py-5"
          : "px-4 py-5"
      }
    >
      <span className="block text-xs tabular-nums text-muted-foreground">
        {number}
      </span>
      <span className="mt-2 block font-medium">{label}</span>
    </li>
  )
}

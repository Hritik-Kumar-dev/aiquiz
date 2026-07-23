import { SparklesIcon } from "lucide-react"

export function KeenMark() {
  return (
    <div className="flex items-center gap-2.5" aria-label="Keen home">
      <span className="grid size-9 place-items-center rounded-xl bg-foreground text-background shadow-sm">
        <SparklesIcon aria-hidden="true" />
      </span>
      <span className="font-heading text-2xl font-semibold tracking-[-0.04em]">Keen</span>
    </div>
  )
}

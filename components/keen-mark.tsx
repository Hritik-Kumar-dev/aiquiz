import { cn } from "@/lib/utils"

export function KeenMark({ inverse = false }: { inverse?: boolean }) {
  return (
    <div className="flex items-center gap-2" aria-label="Keen home">
      <span
        className={cn(
          "grid size-7 place-items-center text-sm font-semibold",
          inverse
            ? "bg-background text-foreground"
            : "bg-foreground text-background",
        )}
      >
        K
      </span>
      <span
        className={cn(
          "text-xl font-semibold tracking-[-0.045em]",
          inverse && "text-background",
        )}
      >
        keen
      </span>
      <span className="mt-3 size-1.5 bg-accent" aria-hidden="true" />
    </div>
  )
}

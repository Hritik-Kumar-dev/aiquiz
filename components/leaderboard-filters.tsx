"use client"

import { useRouter, usePathname, useSearchParams } from "next/navigation"
import { useCallback } from "react"

import { cn } from "@/lib/utils"
import type { LeaderboardSubject, LeaderboardTimeframe } from "@/app/leaderboard/page"

const TIMEFRAME_LABELS: Record<LeaderboardTimeframe, string> = {
  all: "All time",
  month: "This month",
  week: "This week",
}

type LeaderboardFiltersProps = {
  subjects: ("All" | LeaderboardSubject)[]
  activeSubject: LeaderboardSubject
  activeTimeframe: LeaderboardTimeframe
}

export function LeaderboardFilters({
  subjects,
  activeSubject,
  activeTimeframe,
}: LeaderboardFiltersProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const buildUrl = useCallback(
    (updates: Record<string, string>) => {
      const params = new URLSearchParams(searchParams.toString())
      for (const [key, value] of Object.entries(updates)) {
        if (value === "All" || value === "all") {
          params.delete(key)
        } else {
          params.set(key, value)
        }
      }
      const qs = params.toString()
      return qs ? `${pathname}?${qs}` : pathname
    },
    [pathname, searchParams],
  )

  return (
    <div className="mt-8 flex flex-col gap-5 border-b border-foreground/15 pb-8 sm:flex-row sm:items-center sm:justify-between">
      {/* Subject scroll tabs */}
      <div
        className="flex gap-1 overflow-x-auto pb-1"
        role="tablist"
        aria-label="Filter by subject"
      >
        {subjects.map((subject) => {
          const active = subject === activeSubject
          return (
            <button
              key={subject}
              role="tab"
              aria-selected={active}
              onClick={() => router.push(buildUrl({ subject }))}
              className={cn(
                "inline-flex h-8 shrink-0 items-center px-3 text-sm font-medium transition-colors",
                active
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              {subject}
            </button>
          )
        })}
      </div>

      {/* Timeframe toggle */}
      <div
        className="flex shrink-0 gap-0 border border-border"
        role="group"
        aria-label="Filter by time period"
      >
        {(Object.keys(TIMEFRAME_LABELS) as LeaderboardTimeframe[]).map(
          (timeframe) => {
            const active = timeframe === activeTimeframe
            return (
              <button
                key={timeframe}
                onClick={() => router.push(buildUrl({ timeframe }))}
                className={cn(
                  "h-8 px-3 text-xs font-medium transition-colors",
                  active
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                {TIMEFRAME_LABELS[timeframe]}
              </button>
            )
          },
        )}
      </div>
    </div>
  )
}

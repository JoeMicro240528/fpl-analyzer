"use client"

import * as React from "react"
import { CalendarOff, RefreshCw, Calendar, CalendarRange } from "lucide-react"
import type { GameweekFixtures } from "@/lib/fpl-types"
import { GameweekSelector } from "@/components/fixtures/gameweek-selector"
import { GameweekSummaryBar } from "@/components/fixtures/gameweek-summary-bar"
import { MatchCard, MatchCardSkeleton } from "@/components/fixtures/match-card"
import { FdrPage } from "@/components/fdr/fdr-page"
import { useLanguage } from "@/components/language-provider"
import { cn } from "@/lib/utils"

interface FixturesPageProps {
  /** Current gameweek from team data — used as default */
  gameweek: number
  onNavigateToAssistant?: (teamShort?: string) => void
}

type SubTab = "matches" | "fdr"

async function fetchFixtures(gw: number): Promise<GameweekFixtures | null> {
  try {
    const res = await fetch(`/api/fixtures?gw=${gw}`, { cache: "no-store" })
    if (!res.ok) return null
    return (await res.json()) as GameweekFixtures
  } catch {
    return null
  }
}

export function FixturesPage({ gameweek, onNavigateToAssistant }: FixturesPageProps) {
  const { t } = useLanguage()
  const [subTab, setSubTab] = React.useState<SubTab>("matches")
  const [selectedGw, setSelectedGw] = React.useState(gameweek)
  const [data, setData] = React.useState<GameweekFixtures | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    let alive = true
    setLoading(true)
    setError(null)
    fetchFixtures(selectedGw).then((result) => {
      if (!alive) return
      if (!result) setError("Could not load fixtures.")
      else setData(result)
      setLoading(false)
    })
    return () => {
      alive = false
    }
  }, [selectedGw])

  // Derive availableGws from data, or build fallback range 1–38
  const availableGws = data?.availableGws ?? Array.from({ length: 38 }, (_, i) => i + 1)
  const currentGw = data?.currentGw ?? gameweek

  return (
    <div className="flex flex-col gap-5">
      {/* Sub-tab Navigation Header */}
      <div className="inline-flex w-fit rounded-2xl border border-white/10 bg-[#151c29] p-1.5 shadow-lg">
        <button
          type="button"
          onClick={() => setSubTab("matches")}
          className={cn(
            "flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-black tracking-wide transition-all",
            subTab === "matches"
              ? "bg-[#37003c] text-white shadow-md shadow-[#37003c]/40"
              : "text-slate-400 hover:text-white",
          )}
        >
          <Calendar className="size-4" />
          <span>{t("fixtures.title")}</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab("fdr")}
          className={cn(
            "flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-black tracking-wide transition-all",
            subTab === "fdr"
              ? "bg-[#37003c] text-white shadow-md shadow-[#37003c]/40"
              : "text-slate-400 hover:text-white",
          )}
        >
          <CalendarRange className="size-4" />
          <span>{t("fdr.title")}</span>
        </button>
      </div>

      {/* Render sub-tab content */}
      {subTab === "fdr" ? (
        <FdrPage onNavigateToAssistant={onNavigateToAssistant} />
      ) : (
        <>
          {/* Matches Page header */}
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-black uppercase tracking-[0.16em] text-[#00ff87]">
                {t("fixtures.title")}
              </p>
              {data && (
                <h2 className="mt-0.5 text-2xl font-black tracking-tight text-white">
                  {data.label}
                </h2>
              )}
            </div>

            {/* Refresh button */}
            <button
              type="button"
              onClick={() => setSelectedGw((g) => g)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#151c29] px-3 py-2 text-xs font-bold text-slate-400 hover:text-white transition-colors"
              aria-label="Refresh fixtures"
            >
              <RefreshCw className="size-3.5" aria-hidden="true" />
              {t("fixtures.updatedAgo")}
            </button>
          </div>

          {/* GW Selector */}
          <GameweekSelector
            currentGw={currentGw}
            selectedGw={selectedGw}
            availableGws={availableGws}
            onSelect={(gw) => setSelectedGw(gw)}
            deadlineLabel={data?.deadlineLabel}
          />

          {/* Summary Bar */}
          {!loading && data && (
            <GameweekSummaryBar
              totalGoals={data.totalGoals}
              mostGoalsInMatch={data.mostGoalsInMatch}
              averageScore={data.averageScore}
              highestScore={data.highestScore}
            />
          )}

          {/* Loading skeleton */}
          {loading && (
            <div className="flex flex-col gap-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <MatchCardSkeleton key={i} />
              ))}
            </div>
          )}

          {/* Error state */}
          {!loading && error && (
            <div className="flex flex-col items-center gap-3 rounded-2xl border border-red-500/30 bg-red-500/10 p-8 text-center">
              <p className="text-sm font-bold text-red-300">{error}</p>
              <button
                type="button"
                onClick={() => setSelectedGw((g) => g)}
                className="rounded-xl bg-red-500/20 px-4 py-2 text-xs font-bold text-red-300 hover:bg-red-500/30 transition-colors"
              >
                Try again
              </button>
            </div>
          )}

          {/* Empty state — future GW with no data */}
          {!loading && !error && data && data.matches.length === 0 && (
            <div className="flex flex-col items-center gap-4 rounded-2xl border border-white/10 bg-[#151c29] p-10 text-center">
              <span className="flex size-14 items-center justify-center rounded-2xl bg-[#37003c]/20 text-[#37003c]">
                <CalendarOff className="size-7 text-purple-400" aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-lg font-black text-white">{t("fixtures.noFixtures")}</h3>
                <p className="mt-1 text-sm text-slate-400">{t("fixtures.noFixturesDetail")}</p>
              </div>
            </div>
          )}

          {/* Match cards */}
          {!loading && !error && data && data.matches.length > 0 && (
            <div className="flex flex-col gap-3">
              {data.matches.map((match) => (
                <MatchCard key={match.id} match={match} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}

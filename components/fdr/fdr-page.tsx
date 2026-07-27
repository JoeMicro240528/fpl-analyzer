"use client"

import * as React from "react"
import { CalendarRange } from "lucide-react"
import type { FdrAnalysisData } from "@/lib/fpl-types"
import { FdrControls, type FdrMode, type LayoutView, type SortOrder } from "@/components/fdr/fdr-controls"
import { FdrLegend } from "@/components/fdr/fdr-legend"
import { FdrMatrix } from "@/components/fdr/fdr-matrix"
import { FdrCardsView } from "@/components/fdr/fdr-cards-view"
import { FdrSummaryStrip } from "@/components/fdr/fdr-summary-strip"
import { useLanguage } from "@/components/language-provider"

interface FdrPageProps {
  onNavigateToAssistant?: (teamShort: string) => void
}

async function fetchFdrData(horizon: number): Promise<FdrAnalysisData | null> {
  try {
    const res = await fetch(`/api/fdr?horizon=${horizon}`, { cache: "no-store" })
    if (!res.ok) return null
    return (await res.json()) as FdrAnalysisData
  } catch {
    return null
  }
}

export function FdrPage({ onNavigateToAssistant }: FdrPageProps) {
  const { t } = useLanguage()
  const [horizon, setHorizon] = React.useState(5)
  const [mode, setMode] = React.useState<FdrMode>("overall")
  const [sortOrder, setSortOrder] = React.useState<SortOrder>("easiest")
  const [searchQuery, setSearchQuery] = React.useState("")
  const [layoutView, setLayoutView] = React.useState<LayoutView>("matrix")

  const [data, setData] = React.useState<FdrAnalysisData | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    let alive = true
    setLoading(true)
    setError(null)

    fetchFdrData(horizon).then((result) => {
      if (!alive) return
      if (!result) setError("Could not load FDR data.")
      else setData(result)
      setLoading(false)
    })

    return () => {
      alive = false
    }
  }, [horizon])

  // Filter & Sort team rows based on controls
  const processedTeams = React.useMemo(() => {
    if (!data?.teams) return []

    const q = searchQuery.toLowerCase().trim()
    let filtered = data.teams.filter(
      (t) =>
        q === "" ||
        t.teamName.toLowerCase().includes(q) ||
        t.teamShort.toLowerCase().includes(q),
    )

    // Sort by selected mode & direction
    filtered = [...filtered].sort((a, b) => {
      const valA =
        mode === "attack"
          ? a.attackAvgDifficulty
          : mode === "defence"
          ? a.defenceAvgDifficulty
          : a.avgDifficulty
      const valB =
        mode === "attack"
          ? b.attackAvgDifficulty
          : mode === "defence"
          ? b.defenceAvgDifficulty
          : b.avgDifficulty

      return sortOrder === "easiest" ? valA - valB : valB - valA
    })

    return filtered
  }, [data, searchQuery, mode, sortOrder])

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div>
        <p className="text-[11px] font-black uppercase tracking-[0.16em] text-[#00ff87]">
          {t("fdr.title")}
        </p>
        <h2 className="mt-0.5 text-2xl font-black tracking-tight text-white flex items-center gap-2">
          <CalendarRange className="size-6 text-[#00ff87]" aria-hidden="true" />
          {t("fdr.title")}
        </h2>
        <p className="mt-1 text-xs text-slate-400 font-semibold">{t("fdr.subtitle")}</p>
      </div>

      {/* Summary Insight Cards */}
      {!loading && data && <FdrSummaryStrip data={data} />}

      {/* Legend Bar */}
      <FdrLegend />

      {/* Controls Bar */}
      <FdrControls
        horizon={horizon}
        onHorizonChange={setHorizon}
        mode={mode}
        onModeChange={setMode}
        sortOrder={sortOrder}
        onSortOrderChange={setSortOrder}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        layoutView={layoutView}
        onLayoutViewChange={setLayoutView}
      />

      {/* Loading Skeleton */}
      {loading && (
        <div className="flex flex-col gap-3 animate-pulse">
          <div className="h-16 rounded-2xl bg-[#151c29] border border-white/10" />
          <div className="h-96 rounded-2xl bg-[#151c29] border border-white/10" />
        </div>
      )}

      {/* Error state */}
      {!loading && error && (
        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-center text-sm font-bold text-red-300">
          {error}
        </div>
      )}

      {/* Main Grid / Cards View */}
      {!loading && !error && data && (
        <>
          {layoutView === "matrix" ? (
            <FdrMatrix
              teams={processedTeams}
              availableEvents={data.availableEvents}
              mode={mode}
              onNavigateToAssistant={onNavigateToAssistant}
            />
          ) : (
            <FdrCardsView
              teams={processedTeams}
              availableEvents={data.availableEvents}
              mode={mode}
              onNavigateToAssistant={onNavigateToAssistant}
            />
          )}
        </>
      )}
    </div>
  )
}

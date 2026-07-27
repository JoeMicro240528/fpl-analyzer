"use client"

import * as React from "react"
import { Sparkles, Flame, AlertCircle, Zap } from "lucide-react"
import type { FdrAnalysisData } from "@/lib/fpl-types"
import { useLanguage } from "@/components/language-provider"

interface FdrSummaryStripProps {
  data: FdrAnalysisData
}

export function FdrSummaryStrip({ data }: FdrSummaryStripProps) {
  const { t } = useLanguage()

  // Format blank events summary
  const blankSummary = React.useMemo(() => {
    if (!data.upcomingBlanks.length) return t("fdr.noBlanks")
    const events = Array.from(new Set(data.upcomingBlanks.map((b) => b.event)))
    const count = data.upcomingBlanks.length
    return `${count} team${count > 1 ? "s" : ""} in GW${events.join(", GW")}`
  }, [data.upcomingBlanks, t])

  // Format double events summary
  const doubleSummary = React.useMemo(() => {
    if (!data.upcomingDoubles.length) return t("fdr.noDoubles")
    const events = Array.from(new Set(data.upcomingDoubles.map((d) => d.event)))
    const count = data.upcomingDoubles.length
    return `${count} team${count > 1 ? "s" : ""} in GW${events.join(", GW")}`
  }, [data.upcomingDoubles, t])

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {/* Best Run Card */}
      <div className="flex items-center gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 shadow-md">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400">
          <Sparkles className="size-5" aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-black uppercase tracking-wider text-emerald-400">
            {t("fdr.bestRun")}
          </p>
          <p className="truncate text-sm font-black text-white">
            {data.bestRunTeam ? data.bestRunTeam.teamName : "—"}
          </p>
          <p className="text-[10px] text-emerald-300/80 font-bold">
            {data.bestRunTeam ? t("fdr.avgDiff", { val: data.bestRunTeam.avgDiff.toFixed(2) }) : ""}
          </p>
        </div>
      </div>

      {/* Toughest Run Card */}
      <div className="flex items-center gap-3 rounded-2xl border border-red-500/30 bg-red-500/10 p-3.5 shadow-md">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-red-500/20 text-red-400">
          <Flame className="size-5" aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-black uppercase tracking-wider text-red-400">
            {t("fdr.toughestRun")}
          </p>
          <p className="truncate text-sm font-black text-white">
            {data.toughestRunTeam ? data.toughestRunTeam.teamName : "—"}
          </p>
          <p className="text-[10px] text-red-300/80 font-bold">
            {data.toughestRunTeam ? t("fdr.avgDiff", { val: data.toughestRunTeam.avgDiff.toFixed(2) }) : ""}
          </p>
        </div>
      </div>

      {/* Blank GWs Alert Card */}
      <div className="flex items-center gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3.5 shadow-md">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/20 text-amber-400">
          <AlertCircle className="size-5" aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-black uppercase tracking-wider text-amber-400">
            {t("fdr.blanksAlert")}
          </p>
          <p className="truncate text-xs font-bold text-white leading-snug">
            {blankSummary}
          </p>
        </div>
      </div>

      {/* Double GWs Alert Card */}
      <div className="flex items-center gap-3 rounded-2xl border border-purple-500/30 bg-purple-500/10 p-3.5 shadow-md">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-purple-500/20 text-purple-300">
          <Zap className="size-5" aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-black uppercase tracking-wider text-purple-300">
            {t("fdr.doublesAlert")}
          </p>
          <p className="truncate text-xs font-bold text-white leading-snug">
            {doubleSummary}
          </p>
        </div>
      </div>
    </div>
  )
}

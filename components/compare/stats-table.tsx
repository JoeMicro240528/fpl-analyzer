"use client"

import * as React from "react"
import type { ComparePlayerDetail } from "@/lib/fpl-types"
import { DIFF_COLOR, SLOT_COLORS } from "@/components/compare/player-picker"
import { useLanguage } from "@/components/language-provider"
import { cn } from "@/lib/utils"

interface StatsTableProps {
  players: ComparePlayerDetail[]
}

type StatRowConfig = {
  key: string
  labelKey: string
  getValue: (p: ComparePlayerDetail) => number | string
  format: (v: number | string) => string
  higherIsBetter?: boolean
  lowerIsBetter?: boolean
}

export function StatsTable({ players }: StatsTableProps) {
  const { t } = useLanguage()

  const rows: StatRowConfig[] = [
    {
      key: "price",
      labelKey: "compare.stat.price",
      getValue: (p) => p.price,
      format: (v) => `£${Number(v).toFixed(1)}m`,
      lowerIsBetter: true,
    },
    {
      key: "totalPoints",
      labelKey: "compare.stat.totalPoints",
      getValue: (p) => p.totalPoints,
      format: (v) => `${v}`,
      higherIsBetter: true,
    },
    {
      key: "form",
      labelKey: "compare.stat.form",
      getValue: (p) => p.form,
      format: (v) => Number(v).toFixed(1),
      higherIsBetter: true,
    },
    {
      key: "ppg",
      labelKey: "compare.stat.ppg",
      getValue: (p) => p.pointsPerGame,
      format: (v) => Number(v).toFixed(1),
      higherIsBetter: true,
    },
    {
      key: "goals",
      labelKey: "compare.stat.goals",
      getValue: (p) => p.goals,
      format: (v) => `${v}`,
      higherIsBetter: true,
    },
    {
      key: "assists",
      labelKey: "compare.stat.assists",
      getValue: (p) => p.assists,
      format: (v) => `${v}`,
      higherIsBetter: true,
    },
    {
      key: "cleanSheets",
      labelKey: "compare.stat.cleanSheets",
      getValue: (p) => p.cleanSheets,
      format: (v) => `${v}`,
      higherIsBetter: true,
    },
    {
      key: "xg",
      labelKey: "compare.stat.xg",
      getValue: (p) => p.expectedGoals,
      format: (v) => Number(v).toFixed(2),
      higherIsBetter: true,
    },
    {
      key: "xa",
      labelKey: "compare.stat.xa",
      getValue: (p) => p.expectedAssists,
      format: (v) => Number(v).toFixed(2),
      higherIsBetter: true,
    },
    {
      key: "minutes",
      labelKey: "compare.stat.minutes",
      getValue: (p) => p.minutes,
      format: (v) => `${v}'`,
      higherIsBetter: true,
    },
    {
      key: "ownership",
      labelKey: "compare.stat.ownership",
      getValue: (p) => p.selectedBy,
      format: (v) => `${Number(v).toFixed(1)}%`,
      higherIsBetter: true,
    },
  ]

  return (
    <div className="rounded-2xl border border-white/10 bg-[#151c29] overflow-hidden shadow-xl">
      {/* Table Header */}
      <div className="grid grid-cols-[1.2fr_repeat(3,1fr)] items-center border-b border-white/10 bg-white/4 p-3.5 text-xs font-black uppercase tracking-wider text-slate-400">
        <div>Stat</div>
        {players.map((player, idx) => {
          const color = SLOT_COLORS[idx]
          return (
            <div key={player.id} className={cn("text-center truncate px-1", color.text)}>
              {player.webName}
            </div>
          )
        })}
        {/* Fill empty columns if fewer than 3 players */}
        {Array.from({ length: 3 - players.length }).map((_, idx) => (
          <div key={idx} className="text-center text-slate-600">—</div>
        ))}
      </div>

      {/* Table Rows */}
      <div className="divide-y divide-white/5">
        {rows.map((row) => {
          const rawValues = players.map((p) => Number(row.getValue(p)))
          let bestVal: number | null = null

          if (rawValues.length > 0) {
            if (row.higherIsBetter) {
              bestVal = Math.max(...rawValues)
            } else if (row.lowerIsBetter) {
              bestVal = Math.min(...rawValues)
            }
          }

          return (
            <div key={row.key} className="grid grid-cols-[1.2fr_repeat(3,1fr)] items-center p-3 text-xs">
              <span className="font-bold text-slate-300 truncate">{t(row.labelKey as any)}</span>
              {players.map((player) => {
                const valNum = Number(row.getValue(player))
                const valFormatted = row.format(row.getValue(player))
                const isBest = bestVal !== null && valNum === bestVal && rawValues.length > 1 && Math.max(...rawValues) !== Math.min(...rawValues)

                return (
                  <div key={player.id} className="flex justify-center px-1">
                    <span
                      className={cn(
                        "tabular px-2 py-1 rounded-lg text-center font-bold transition-all",
                        isBest
                          ? "bg-[#00ff87]/15 text-[#00ff87] border border-[#00ff87]/30 shadow-sm shadow-[#00ff87]/20"
                          : "text-slate-300",
                      )}
                    >
                      {valFormatted}
                      {isBest && <span className="ms-1 text-[10px]" title={t("compare.best")}>🏆</span>}
                    </span>
                  </div>
                )
              })}
              {Array.from({ length: 3 - players.length }).map((_, idx) => (
                <div key={idx} className="text-center text-slate-600">—</div>
              ))}
            </div>
          )
        })}

        {/* Next Fixtures Row */}
        <div className="grid grid-cols-[1.2fr_repeat(3,1fr)] items-center p-3 text-xs">
          <span className="font-bold text-slate-300 truncate">{t("compare.stat.nextFixtures")}</span>
          {players.map((player) => (
            <div key={player.id} className="flex items-center justify-center gap-1.5 px-1">
              {player.upcomingFixtures.map((fix, idx) => (
                <div
                  key={idx}
                  title={`${fix.label} (FDR ${fix.difficulty})`}
                  className={cn(
                    "flex size-6 items-center justify-center rounded-md text-[9px] font-black text-slate-950 shadow-sm",
                    DIFF_COLOR[fix.difficulty] ?? "bg-slate-500",
                  )}
                >
                  {fix.label.split(" ")[0]}
                </div>
              ))}
            </div>
          ))}
          {Array.from({ length: 3 - players.length }).map((_, idx) => (
            <div key={idx} className="text-center text-slate-600">—</div>
          ))}
        </div>
      </div>
    </div>
  )
}

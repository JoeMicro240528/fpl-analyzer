"use client"

import * as React from "react"
import type { ComparePlayerDetail } from "@/lib/fpl-types"
import { SLOT_COLORS } from "@/components/compare/player-picker"
import { useLanguage } from "@/components/language-provider"
import { cn } from "@/lib/utils"

interface TrendChartProps {
  players: ComparePlayerDetail[]
}

type Metric = "points" | "minutes" | "xGI"

export function TrendChart({ players }: TrendChartProps) {
  const { t } = useLanguage()
  const [metric, setMetric] = React.useState<Metric>("points")

  // Collect all unique gameweek events from players' history
  const allEvents = React.useMemo(() => {
    const eventsSet = new Set<number>()
    players.forEach((p) => {
      p.history.forEach((h) => eventsSet.add(h.event))
    })
    return Array.from(eventsSet).sort((a, b) => a - b)
  }, [players])

  if (!players.length || !allEvents.length) {
    return (
      <div className="rounded-2xl border border-white/10 bg-[#151c29] p-6 text-center text-sm text-slate-400">
        {t("compare.noHistory")}
      </div>
    )
  }

  // Get value for a player at a specific event
  const getValue = (player: ComparePlayerDetail, event: number) => {
    const entry = player.history.find((h) => h.event === event)
    if (!entry) return 0
    if (metric === "points") return entry.points
    if (metric === "minutes") return entry.minutes
    return Number(entry.expectedGoalInvolvement.toFixed(2))
  }

  // Find max value for Y-axis scaling
  let maxVal = 0
  players.forEach((p) => {
    p.history.forEach((h) => {
      const v = metric === "points" ? h.points : metric === "minutes" ? h.minutes : h.expectedGoalInvolvement
      if (v > maxVal) maxVal = v
    })
  })
  if (maxVal === 0) maxVal = 10

  const width = 600
  const height = 220
  const paddingX = 40
  const paddingY = 30
  const chartW = width - paddingX * 2
  const chartH = height - paddingY * 2

  const getX = (index: number) => {
    if (allEvents.length <= 1) return width / 2
    return paddingX + (index / (allEvents.length - 1)) * chartW
  }

  const getY = (val: number) => {
    return height - paddingY - (val / maxVal) * chartH
  }

  return (
    <div className="rounded-2xl border border-white/10 bg-[#151c29] p-4 sm:p-5 shadow-xl flex flex-col gap-4">
      {/* Header & Metric Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-xs font-black uppercase tracking-wider text-slate-300">
          {t("compare.chartTitle")}
        </h3>
        <div className="inline-flex rounded-xl border border-white/10 bg-[#0f1623] p-1">
          {(["points", "minutes", "xGI"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMetric(m)}
              className={cn(
                "rounded-lg px-3 py-1.5 text-[10px] font-black uppercase tracking-wide transition-all",
                metric === m
                  ? "bg-[#37003c] text-white shadow-md"
                  : "text-slate-400 hover:text-white",
              )}
            >
              {m === "points"
                ? t("compare.chartPoints")
                : m === "minutes"
                ? t("compare.chartMinutes")
                : t("compare.chartXgXa")}
            </button>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4">
        {players.map((player, idx) => {
          const color = SLOT_COLORS[idx]
          return (
            <div key={player.id} className="flex items-center gap-2">
              <span className={cn("size-2.5 rounded-full", color.dot)} />
              <span className="text-xs font-bold text-slate-300">{player.webName}</span>
            </div>
          )
        })}
      </div>

      {/* SVG Line Chart */}
      <div className="relative w-full overflow-x-auto">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto min-w-[500px] overflow-visible">
          {/* Horizontal Grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
            const y = height - paddingY - ratio * chartH
            const valLabel = Math.round(ratio * maxVal * 10) / 10
            return (
              <g key={ratio}>
                <line x1={paddingX} y1={y} x2={width - paddingX} y2={y} stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" />
                <text x={paddingX - 8} y={y + 4} textAnchor="end" fill="rgba(255,255,255,0.3)" fontSize="9" fontWeight="bold">
                  {valLabel}
                </text>
              </g>
            )
          })}

          {/* Gameweek X Labels */}
          {allEvents.map((event, idx) => {
            const x = getX(idx)
            return (
              <text key={event} x={x} y={height - 8} textAnchor="middle" fill="rgba(255,255,255,0.4)" fontSize="9" fontWeight="bold">
                GW{event}
              </text>
            )
          })}

          {/* Lines for each player */}
          {players.map((player, pIdx) => {
            const color = SLOT_COLORS[pIdx]
            const points = allEvents.map((event, eIdx) => {
              const val = getValue(player, event)
              return { x: getX(eIdx), y: getY(val), val }
            })

            const pathD = points.reduce((acc, pt, i) => (i === 0 ? `M ${pt.x} ${pt.y}` : `${acc} L ${pt.x} ${pt.y}`), "")

            return (
              <g key={player.id}>
                {/* Connecting line */}
                <path d={pathD} fill="none" stroke={color.line} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

                {/* Point dots */}
                {points.map((pt, i) => (
                  <circle
                    key={i}
                    cx={pt.x}
                    cy={pt.y}
                    r="4"
                    fill="#151c29"
                    stroke={color.line}
                    strokeWidth="2.5"
                  >
                    <title>{`${player.webName} (GW${allEvents[i]}): ${pt.val}`}</title>
                  </circle>
                ))}
              </g>
            )
          })}
        </svg>
      </div>
    </div>
  )
}

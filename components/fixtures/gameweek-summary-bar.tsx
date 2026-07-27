"use client"

import { Goal, TrendingUp, BarChart2 } from "lucide-react"
import { useLanguage } from "@/components/language-provider"

interface GameweekSummaryBarProps {
  totalGoals: number
  mostGoalsInMatch: number
  averageScore: number | null
  highestScore: number | null
}

export function GameweekSummaryBar({
  totalGoals,
  mostGoalsInMatch,
  averageScore,
  highestScore,
}: GameweekSummaryBarProps) {
  const { t } = useLanguage()

  const chips = [
    {
      icon: Goal,
      label: t("fixtures.goals"),
      value: totalGoals,
      accent: "text-[#00ff87]",
    },
    {
      icon: TrendingUp,
      label: t("fixtures.mostInMatch"),
      value: mostGoalsInMatch,
      accent: "text-yellow-300",
    },
    ...(averageScore !== null
      ? [
          {
            icon: BarChart2,
            label: t("fixtures.gwAverage"),
            value: averageScore,
            accent: "text-sky-300",
          },
        ]
      : []),
  ]

  if (chips.every((c) => c.value === 0)) return null

  return (
    <div className="flex flex-wrap gap-2">
      {chips.map((chip) => {
        const Icon = chip.icon
        return (
          <div
            key={chip.label}
            className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#151c29] px-3 py-2"
          >
            <Icon className={`size-4 shrink-0 ${chip.accent}`} aria-hidden="true" />
            <span className="text-[11px] font-bold text-slate-400">{chip.label}</span>
            <span className={`tabular text-sm font-black ${chip.accent}`}>{chip.value}</span>
          </div>
        )
      })}
    </div>
  )
}

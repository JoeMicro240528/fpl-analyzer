"use client"

import * as React from "react"
import { Sparkles } from "lucide-react"
import type { ComparePlayerDetail } from "@/lib/fpl-types"
import { useLanguage } from "@/components/language-provider"

interface VerdictCardProps {
  players: ComparePlayerDetail[]
}

export function VerdictCard({ players }: VerdictCardProps) {
  const { t } = useLanguage()

  if (players.length < 2) return null

  // Generate automated verdict
  const verdictText = React.useMemo(() => {
    const sortedByForm = [...players].sort((a, b) => b.form - a.form)
    const sortedByPoints = [...players].sort((a, b) => b.totalPoints - a.totalPoints)
    const sortedByFixture = [...players].sort((a, b) => {
      const avgDiffA = a.upcomingFixtures.reduce((acc, f) => acc + f.difficulty, 0) / (a.upcomingFixtures.length || 1)
      const avgDiffB = b.upcomingFixtures.reduce((acc, f) => acc + f.difficulty, 0) / (b.upcomingFixtures.length || 1)
      return avgDiffA - avgDiffB
    })

    const bestForm = sortedByForm[0]
    const bestFixture = sortedByFixture[0]
    const bestTotal = sortedByPoints[0]

    if (bestForm.id === bestFixture.id) {
      return `${bestForm.webName} stands out with superior form (${bestForm.form.toFixed(1)}) and an easier upcoming fixture run.`
    }

    if (bestForm.id !== bestFixture.id) {
      return `${bestForm.webName} leads in current form (${bestForm.form.toFixed(1)}), but ${bestFixture.webName} has a more favorable upcoming schedule.`
    }

    return `${bestTotal.webName} remains the top overall scorer with ${bestTotal.totalPoints} pts this season.`
  }, [players])

  return (
    <div className="flex items-start gap-3.5 rounded-2xl border border-[#37003c]/40 bg-[#37003c]/15 p-4 text-purple-200 shadow-lg">
      <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#37003c] text-purple-300 shadow-md">
        <Sparkles className="size-4" aria-hidden="true" />
      </div>
      <div className="min-w-0 flex-1">
        <h4 className="text-[10px] font-black uppercase tracking-wider text-purple-300">
          {t("compare.verdictTitle")}
        </h4>
        <p className="mt-1 text-xs font-semibold leading-relaxed text-slate-200">
          {verdictText}
        </p>
      </div>
    </div>
  )
}

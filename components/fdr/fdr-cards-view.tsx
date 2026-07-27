"use client"

import * as React from "react"
import { ChevronDown, Sparkles } from "lucide-react"
import type { TeamFdrFixture, TeamFdrRow } from "@/lib/fpl-types"
import { FDR_CELL_BG } from "@/components/fdr/fdr-legend"
import type { FdrMode } from "@/components/fdr/fdr-controls"
import { useLanguage } from "@/components/language-provider"
import { cn } from "@/lib/utils"

interface FdrCardsViewProps {
  teams: TeamFdrRow[]
  availableEvents: number[]
  mode: FdrMode
  onNavigateToAssistant?: (teamShort: string) => void
}

function getDifficulty(fixture: TeamFdrFixture, mode: FdrMode): 1 | 2 | 3 | 4 | 5 {
  if (mode === "attack") return fixture.attackDifficulty
  if (mode === "defence") return fixture.defenceDifficulty
  return fixture.overallDifficulty
}

export function FdrCardsView({ teams, availableEvents, mode, onNavigateToAssistant }: FdrCardsViewProps) {
  const { t } = useLanguage()
  const [expandedTeamId, setExpandedTeamId] = React.useState<number | null>(null)

  const toggleExpand = (teamId: number) => {
    setExpandedTeamId((prev) => (prev === teamId ? null : teamId))
  }

  return (
    <div className="flex flex-col gap-3">
      {teams.map((team) => {
        const isExpanded = expandedTeamId === team.teamId
        const activeAvg =
          mode === "attack"
            ? team.attackAvgDifficulty
            : mode === "defence"
            ? team.defenceAvgDifficulty
            : team.avgDifficulty

        return (
          <div
            key={team.teamId}
            className="rounded-2xl border border-white/10 bg-[#151c29] p-4 shadow-xl flex flex-col gap-3 transition-all"
          >
            {/* Top row: Team info + Avg rating + toggle */}
            <div
              onClick={() => toggleExpand(team.teamId)}
              className="flex items-center justify-between gap-3 cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <span className="flex size-9 items-center justify-center rounded-xl bg-[#1e2a3a] text-xs font-black text-white border border-white/10">
                  {team.teamShort}
                </span>
                <div>
                  <h4 className="text-sm font-black text-white">{team.teamName}</h4>
                  <p className="text-[10px] font-bold text-slate-400">
                    {t("fdr.avgDiff", { val: activeAvg.toFixed(2) })}
                  </p>
                </div>
              </div>

              <ChevronDown
                className={cn("size-4 text-slate-400 transition-transform duration-200", isExpanded && "rotate-180")}
              />
            </div>

            {/* Fixtures Row Pills */}
            <div className="flex flex-wrap items-center gap-2 border-t border-white/8 pt-3">
              {availableEvents.map((ev) => {
                const cell = team.cells[ev]
                if (!cell || cell.isBlank) {
                  return (
                    <div
                      key={ev}
                      title={`GW${ev}: Blank`}
                      className="flex h-10 min-w-[50px] flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-slate-700 bg-[#0f1623] text-[9px] font-bold text-slate-500"
                    >
                      <span>GW{ev}</span>
                      <span>-</span>
                    </div>
                  )
                }

                if (cell.isDouble) {
                  return (
                    <div
                      key={ev}
                      title={`GW${ev}: Double Gameweek`}
                      className="flex h-10 min-w-[65px] flex-1 items-center justify-center gap-1 rounded-xl border border-purple-500/40 bg-purple-950/40 p-1"
                    >
                      {cell.fixtures.map((fx, idx) => {
                        const diff = getDifficulty(fx, mode)
                        return (
                          <div
                            key={idx}
                            className={cn(
                              "flex flex-1 flex-col items-center justify-center rounded-lg py-0.5 text-[8px] font-black border",
                              FDR_CELL_BG[diff],
                            )}
                          >
                            <span>{fx.opponentShort}</span>
                            <span>{fx.isHome ? "H" : "A"}</span>
                          </div>
                        )
                      })}
                    </div>
                  )
                }

                const fx = cell.fixtures[0]
                const diff = fx ? getDifficulty(fx, mode) : 3

                return (
                  <div
                    key={ev}
                    title={`GW${ev}: vs ${fx?.opponentName} (${fx?.isHome ? "Home" : "Away"})`}
                    className={cn(
                      "flex h-10 min-w-[50px] flex-1 flex-col items-center justify-center rounded-xl p-1 text-[10px] font-black border shadow-sm",
                      FDR_CELL_BG[diff],
                    )}
                  >
                    <span>{fx?.opponentShort}</span>
                    <span className="text-[8px] opacity-80">{fx?.isHome ? "(H)" : "(A)"}</span>
                  </div>
                )
              })}
            </div>

            {/* Expanded details */}
            {isExpanded && (
              <div className="flex flex-col gap-3 border-t border-white/10 pt-3 mt-1">
                <div className="grid gap-2 grid-cols-2 sm:grid-cols-4">
                  {availableEvents.map((ev) => {
                    const cell = team.cells[ev]
                    if (!cell || cell.isBlank) {
                      return (
                        <div key={ev} className="rounded-xl border border-dashed border-slate-700 bg-white/4 p-2 text-[10px] text-slate-500">
                          <span className="font-bold">GW{ev}:</span> Blank
                        </div>
                      )
                    }
                    return cell.fixtures.map((fx, idx) => {
                      const diff = getDifficulty(fx, mode)
                      return (
                        <div
                          key={`${ev}-${idx}`}
                          className={cn(
                            "flex items-center justify-between rounded-xl border p-2 text-[11px] font-bold shadow-sm",
                            FDR_CELL_BG[diff],
                          )}
                        >
                          <div>
                            <p className="text-[9px] uppercase opacity-80">GW{ev} · {fx.isHome ? "Home" : "Away"}</p>
                            <p className="font-black truncate">{fx.opponentName}</p>
                          </div>
                          <span className="text-xs font-black">FDR {diff}</span>
                        </div>
                      )
                    })
                  })}
                </div>

                {onNavigateToAssistant && (
                  <button
                    type="button"
                    onClick={() => onNavigateToAssistant(team.teamShort)}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#00ff87]/30 bg-[#00ff87]/15 py-2 text-xs font-bold text-[#00ff87] hover:bg-[#00ff87]/25 transition-colors shadow-sm"
                  >
                    <Sparkles className="size-3.5" />
                    <span>{t("fdr.viewPlayers")}</span>
                  </button>
                )}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

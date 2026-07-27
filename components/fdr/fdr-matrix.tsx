"use client"

import * as React from "react"
import { ChevronDown, Sparkles } from "lucide-react"
import type { TeamFdrFixture, TeamFdrRow } from "@/lib/fpl-types"
import { FDR_CELL_BG } from "@/components/fdr/fdr-legend"
import type { FdrMode } from "@/components/fdr/fdr-controls"
import { useLanguage } from "@/components/language-provider"
import { cn } from "@/lib/utils"

interface FdrMatrixProps {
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

export function FdrMatrix({ teams, availableEvents, mode, onNavigateToAssistant }: FdrMatrixProps) {
  const { t } = useLanguage()
  const [expandedTeamId, setExpandedTeamId] = React.useState<number | null>(null)

  const toggleExpand = (teamId: number) => {
    setExpandedTeamId((prev) => (prev === teamId ? null : teamId))
  }

  return (
    <div className="rounded-2xl border border-white/10 bg-[#151c29] overflow-hidden shadow-2xl">
      {/* Scrollable Container */}
      <div className="overflow-x-auto">
        <table className="w-full text-start border-collapse">
          {/* Header */}
          <thead>
            <tr className="border-b border-white/10 bg-white/4 text-xs font-black text-slate-400 uppercase tracking-wider">
              {/* Sticky Team Column */}
              <th className="sticky start-0 z-20 bg-[#151c29] px-4 py-3.5 text-start border-e border-white/10 shadow-md min-w-[140px] sm:min-w-[180px]">
                Team
              </th>
              {availableEvents.map((ev) => (
                <th key={ev} className="px-3 py-3.5 text-center min-w-[70px] sm:min-w-[85px]">
                  GW{ev}
                </th>
              ))}
              <th className="px-3 py-3.5 text-center min-w-[65px]">
                Avg
              </th>
            </tr>
          </thead>

          {/* Rows */}
          <tbody className="divide-y divide-white/5 text-xs font-bold">
            {teams.map((team) => {
              const isExpanded = expandedTeamId === team.teamId
              const activeAvg =
                mode === "attack"
                  ? team.attackAvgDifficulty
                  : mode === "defence"
                  ? team.defenceAvgDifficulty
                  : team.avgDifficulty

              return (
                <React.Fragment key={team.teamId}>
                  <tr
                    onClick={() => toggleExpand(team.teamId)}
                    className={cn(
                      "cursor-pointer transition-colors hover:bg-white/4",
                      isExpanded && "bg-white/6",
                    )}
                  >
                    {/* Sticky Team Cell */}
                    <td className="sticky start-0 z-10 bg-[#151c29] px-4 py-3 border-e border-white/10 shadow-sm">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-[#1e2a3a] text-[10px] font-black text-white border border-white/10">
                            {team.teamShort}
                          </span>
                          <span className="truncate text-white font-bold hidden sm:inline">{team.teamName}</span>
                          <span className="truncate text-white font-bold sm:hidden">{team.teamShort}</span>
                        </div>
                        <ChevronDown
                          className={cn("size-3.5 text-slate-500 transition-transform duration-200", isExpanded && "rotate-180")}
                        />
                      </div>
                    </td>

                    {/* Gameweek Cells */}
                    {availableEvents.map((ev) => {
                      const cell = team.cells[ev]
                      if (!cell || cell.isBlank) {
                        return (
                          <td key={ev} className="p-1 text-center">
                            <div className="flex h-12 w-full items-center justify-center rounded-xl bg-[#0f1623] border border-dashed border-slate-700/60 text-[10px] font-bold text-slate-500">
                              -
                            </div>
                          </td>
                        )
                      }

                      if (cell.isDouble) {
                        return (
                          <td key={ev} className="p-1 text-center">
                            <div className="flex flex-col gap-1 rounded-xl bg-purple-950/40 p-1 border border-purple-500/30 shadow-sm">
                              {cell.fixtures.map((fx, idx) => {
                                const diff = getDifficulty(fx, mode)
                                return (
                                  <div
                                    key={idx}
                                    className={cn(
                                      "flex items-center justify-between px-1.5 py-0.5 rounded-lg text-[10px] font-black shadow-sm border",
                                      FDR_CELL_BG[diff],
                                    )}
                                  >
                                    <span>{fx.opponentShort}</span>
                                  </div>
                                )
                              })}
                            </div>
                          </td>
                        )
                      }

                      const fx = cell.fixtures[0]
                      const diff = fx ? getDifficulty(fx, mode) : 3

                      return (
                        <td key={ev} className="p-1 text-center">
                          <div
                            className={cn(
                              "flex h-12 w-full flex-col items-center justify-center rounded-xl p-1 text-[11px] font-black shadow-sm border transition-transform hover:scale-[1.03]",
                              FDR_CELL_BG[diff],
                            )}
                          >
                            <span>{fx.opponentShort}</span>
                            <span className="text-[9px] opacity-85 font-bold">{fx.isHome ? "(H)" : "(A)"}</span>
                          </div>
                        </td>
                      )
                    })}

                    {/* Average FDR Cell */}
                    <td className="px-3 py-3 text-center">
                      <span className="tabular text-xs font-black text-[#00ff87]">
                        {activeAvg.toFixed(2)}
                      </span>
                    </td>
                  </tr>

                  {/* Expanded Detail Row */}
                  {isExpanded && (
                    <tr className="bg-[#0f1623]/80 border-b border-white/10">
                      <td colSpan={availableEvents.length + 2} className="p-4">
                        <div className="flex flex-col gap-3">
                          <div className="flex items-center justify-between gap-3">
                            <h4 className="text-xs font-black uppercase tracking-wider text-slate-300">
                              Upcoming Fixtures for {team.teamName}
                            </h4>
                            {onNavigateToAssistant && (
                              <button
                                type="button"
                                onClick={() => onNavigateToAssistant(team.teamShort)}
                                className="flex items-center gap-1.5 rounded-xl border border-[#00ff87]/30 bg-[#00ff87]/15 px-3 py-1.5 text-xs font-bold text-[#00ff87] hover:bg-[#00ff87]/25 transition-colors shadow-sm"
                              >
                                <Sparkles className="size-3.5" />
                                <span>{t("fdr.viewPlayers")}</span>
                              </button>
                            )}
                          </div>

                          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                            {availableEvents.map((ev) => {
                              const cell = team.cells[ev]
                              if (!cell || cell.isBlank) {
                                return (
                                  <div key={ev} className="rounded-xl border border-dashed border-slate-700 bg-white/4 p-2.5 text-xs text-slate-500">
                                    <span className="font-bold">GW{ev}:</span> Blank Gameweek
                                  </div>
                                )
                              }
                              return cell.fixtures.map((fx, idx) => {
                                const diff = getDifficulty(fx, mode)
                                return (
                                  <div
                                    key={`${ev}-${idx}`}
                                    className={cn(
                                      "flex items-center justify-between rounded-xl border p-2.5 text-xs font-bold shadow-sm",
                                      FDR_CELL_BG[diff],
                                    )}
                                  >
                                    <div>
                                      <p className="text-[10px] uppercase opacity-80">GW{ev} · {fx.isHome ? "Home" : "Away"}</p>
                                      <p className="font-black">{fx.opponentName}</p>
                                    </div>
                                    <span className="text-base font-black">FDR {diff}</span>
                                  </div>
                                )
                              })
                            })}
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

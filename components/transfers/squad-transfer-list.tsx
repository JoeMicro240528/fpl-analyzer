"use client"

import * as React from "react"
import { ArrowUpRight, AlertCircle, Check } from "lucide-react"
import type { SquadPlayer } from "@/lib/fpl-types"
import { PlayerImage } from "@/components/player-image"
import { useLanguage } from "@/components/language-provider"
import { cn } from "@/lib/utils"

interface SquadTransferListProps {
  squad: SquadPlayer[]
  queuedOutIds: number[]
  onSelectOut: (player: SquadPlayer) => void
}

export function SquadTransferList({
  squad,
  queuedOutIds,
  onSelectOut,
}: SquadTransferListProps) {
  const { t } = useLanguage()

  // Order squad: Starters first, then Bench
  const sortedSquad = React.useMemo(() => {
    return [...squad].sort((a, b) => a.benchOrder - b.benchOrder)
  }, [squad])

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-[#151c29] p-4 shadow-xl">
      <div className="flex items-center justify-between gap-2 border-b border-white/8 pb-3">
        <h3 className="text-xs font-black uppercase tracking-wider text-slate-300">
          {t("transfers.currentSquad")}
        </h3>
        <span className="text-[10px] font-bold text-slate-400">
          {squad.length} Players
        </span>
      </div>

      <div className="divide-y divide-white/5 max-h-[380px] overflow-y-auto pe-1">
        {sortedSquad.map((player) => {
          const isQueued = queuedOutIds.includes(player.id)
          const isFlagged = player.status !== "a"

          return (
            <div
              key={player.id}
              className={cn(
                "flex items-center gap-3 py-2 px-2 rounded-xl transition-all",
                isQueued ? "bg-red-500/10 border border-red-500/20" : "hover:bg-white/4",
              )}
            >
              <PlayerImage
                photoUrl={player.photoUrl}
                teamShortName={player.teamShort}
                playerName={player.webName}
                size="sm"
                className="rounded-xl border border-white/10 shrink-0"
              />

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <p className="truncate text-xs font-black text-white">{player.webName}</p>
                  {isFlagged && (
                    <span
                      title={player.news || "Unavailable / Doubtful"}
                      className="flex items-center gap-0.5 rounded bg-red-500/20 px-1 py-0.2 text-[9px] font-black text-red-300 border border-red-500/30"
                    >
                      <AlertCircle className="size-2.5" />
                      <span>Flagged</span>
                    </span>
                  )}
                </div>
                <p className="text-[10px] text-slate-400">
                  {player.teamShort} · <span className="font-bold text-slate-300">{player.position}</span> · Form: {player.form}
                </p>
              </div>

              <div className="text-end shrink-0">
                <p className="tabular text-xs font-black text-white">
                  £{player.price.toFixed(1)}m
                </p>
              </div>

              <button
                type="button"
                disabled={isQueued}
                onClick={() => onSelectOut(player)}
                className={cn(
                  "flex shrink-0 items-center gap-1 rounded-xl px-2.5 py-1.5 text-[10px] font-black tracking-wide transition-all",
                  isQueued
                    ? "bg-red-500/20 text-red-300 border border-red-500/30 cursor-default"
                    : "bg-red-500/15 text-red-400 hover:bg-red-500/30 border border-red-500/25",
                )}
              >
                {isQueued ? (
                  <>
                    <Check className="size-3" />
                    <span>{t("transfers.queuedOut")}</span>
                  </>
                ) : (
                  <>
                    <ArrowUpRight className="size-3" />
                    <span>{t("transfers.transferOut")}</span>
                  </>
                )}
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}

"use client"

import * as React from "react"
import { History, ChevronDown, ArrowRight } from "lucide-react"
import type { TransferHistoryData } from "@/lib/fpl-types"
import { PlayerImage } from "@/components/player-image"
import { useLanguage } from "@/components/language-provider"
import { cn } from "@/lib/utils"

interface TransferHistoryListProps {
  data: TransferHistoryData | null
  loading: boolean
}

export function TransferHistoryList({ data, loading }: TransferHistoryListProps) {
  const { t } = useLanguage()
  const [open, setOpen] = React.useState(true)

  const items = data?.history ?? []

  // Group transfers by gameweek
  const groupedByGw = React.useMemo(() => {
    const map = new Map<number, typeof items>()
    items.forEach((item) => {
      const list = map.get(item.event) ?? []
      list.push(item)
      map.set(item.event, list)
    })
    return Array.from(map.entries()).sort((a, b) => b[0] - a[0])
  }, [items])

  if (loading) {
    return (
      <div className="rounded-2xl border border-white/10 bg-[#151c29] p-4 shadow-xl animate-pulse">
        <div className="h-6 w-36 rounded bg-white/8 mb-3" />
        <div className="h-20 rounded-xl bg-white/5" />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-[#151c29] p-4 shadow-xl">
      <div
        onClick={() => setOpen((prev) => !prev)}
        className="flex items-center justify-between gap-2 cursor-pointer"
      >
        <div className="flex items-center gap-2">
          <History className="size-4 text-purple-400" aria-hidden="true" />
          <h3 className="text-xs font-black uppercase tracking-wider text-slate-300">
            {t("transfers.historyTitle")}
          </h3>
          {data && data.totalPointsCost > 0 && (
            <span className="rounded-full bg-red-500/20 border border-red-500/30 px-2 py-0.5 text-[10px] font-black text-red-300">
              {t("transfers.totalHits", { cost: data.totalPointsCost })}
            </span>
          )}
        </div>

        <ChevronDown
          className={cn("size-4 text-slate-400 transition-transform duration-200", open && "rotate-180")}
        />
      </div>

      {open && (
        <div className="flex flex-col gap-4 border-t border-white/8 pt-3 mt-1">
          {groupedByGw.length === 0 ? (
            <p className="py-6 text-center text-xs text-slate-400 font-semibold">
              {t("transfers.historyEmpty")}
            </p>
          ) : (
            groupedByGw.map(([gw, txs]) => (
              <div key={gw} className="flex flex-col gap-2">
                <p className="text-[10px] font-black uppercase tracking-wider text-purple-400">
                  Gameweek {gw} ({txs.length} transfer{txs.length > 1 ? "s" : ""})
                </p>
                <div className="flex flex-col gap-2">
                  {txs.map((tx, idx) => (
                    <div
                      key={`${gw}-${idx}`}
                      className="flex items-center justify-between gap-2 rounded-xl border border-white/5 bg-white/4 p-2.5 text-xs"
                    >
                      {/* Player Out */}
                      <div className="flex items-center gap-2 min-w-0">
                        <PlayerImage
                          photoUrl={tx.elementOutPhoto}
                          teamShortName=""
                          playerName={tx.elementOutName}
                          size="sm"
                          className="rounded-lg border border-red-500/30 bg-red-500/10 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="truncate font-bold text-red-300">{tx.elementOutName}</p>
                          <p className="text-[10px] text-slate-400">£{tx.elementOutCost.toFixed(1)}m</p>
                        </div>
                      </div>

                      {/* Arrow */}
                      <ArrowRight className="size-4 shrink-0 text-slate-500" />

                      {/* Player In */}
                      <div className="flex items-center gap-2 min-w-0">
                        <PlayerImage
                          photoUrl={tx.elementInPhoto}
                          teamShortName=""
                          playerName={tx.elementInName}
                          size="sm"
                          className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="truncate font-bold text-[#00ff87]">{tx.elementInName}</p>
                          <p className="text-[10px] text-slate-400">£{tx.elementInCost.toFixed(1)}m</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}

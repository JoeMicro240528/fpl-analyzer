"use client"

import * as React from "react"
import { Trophy, Plus, X, ArrowRight } from "lucide-react"
import type { MiniLeague } from "@/lib/fpl-types"
import { useLanguage } from "@/components/language-provider"
import { cn } from "@/lib/utils"

interface LeagueSelectorProps {
  leagues: MiniLeague[]
  selectedLeagueId: number | null
  onSelectLeague: (id: number) => void
  onJoinCustomLeague: (id: number) => void
}

export function LeagueSelector({
  leagues,
  selectedLeagueId,
  onSelectLeague,
  onJoinCustomLeague,
}: LeagueSelectorProps) {
  const { t } = useLanguage()
  const [showModal, setShowModal] = React.useState(false)
  const [inputVal, setInputVal] = React.useState("")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const id = Number(inputVal.trim())
    if (Number.isInteger(id) && id > 0) {
      onJoinCustomLeague(id)
      setShowModal(false)
      setInputVal("")
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        {/* League Tabs */}
        <div className="inline-flex flex-wrap rounded-2xl border border-white/10 bg-[#151c29] p-1.5 shadow-lg">
          {leagues.map((league) => {
            const isSelected = selectedLeagueId === league.id
            return (
              <button
                key={league.id}
                type="button"
                onClick={() => onSelectLeague(league.id)}
                className={cn(
                  "flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-black tracking-wide transition-all",
                  isSelected
                    ? "bg-[#37003c] text-white shadow-md shadow-[#37003c]/40"
                    : "text-slate-400 hover:text-white",
                )}
              >
                <Trophy className="size-3.5 text-yellow-400" />
                <span className="truncate max-w-[140px] sm:max-w-[200px]">{league.name}</span>
                {league.rank && (
                  <span className="tabular text-[10px] bg-white/10 px-1.5 py-0.5 rounded-md text-slate-300">
                    #{league.rank}
                  </span>
                )}
              </button>
            )
          })}
        </div>

        {/* Join League Button */}
        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="flex items-center gap-1.5 rounded-2xl border border-white/10 bg-[#151c29] px-3.5 py-2 text-xs font-bold text-slate-300 hover:text-white hover:border-white/20 transition-all shadow-lg ms-auto"
        >
          <Plus className="size-3.5 text-[#00ff87]" />
          <span>{t("miniLeague.joinLeague")}</span>
        </button>
      </div>

      {/* Modal to Enter League ID */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={(e) => e.target === e.currentTarget && setShowModal(false)}
        >
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#0f1623] shadow-2xl p-5 flex flex-col gap-4 animate-rise"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-yellow-400">
                <Trophy className="size-5" />
                <h3 className="text-sm font-black text-white">{t("miniLeague.enterIdPrompt")}</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:text-white"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="flex flex-col gap-1.5">
              <input
                value={inputVal}
                inputMode="numeric"
                onChange={(e) => setInputVal(e.target.value.replace(/[^\d]/g, ""))}
                placeholder={t("miniLeague.leagueIdPlaceholder")}
                className="w-full rounded-xl border border-white/10 bg-[#151c29] px-3.5 py-2.5 text-sm font-bold text-white outline-none focus:border-[#00ff87] placeholder:text-slate-500"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs font-bold text-slate-300 hover:bg-white/10"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!inputVal.trim()}
                className="flex items-center gap-1.5 rounded-xl bg-[#37003c] px-4 py-2 text-xs font-black text-white hover:bg-[#4a0050] transition-colors disabled:opacity-50"
              >
                <span>{t("miniLeague.joinCTA")}</span>
                <ArrowRight className="size-3.5" />
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  )
}

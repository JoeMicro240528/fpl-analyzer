"use client"

import * as React from "react"
import { ArrowRight, Trash2, Search, X, CheckCircle, AlertTriangle, Sparkles } from "lucide-react"
import type { PlayerRecommendation, SimulatedSwap, SquadPlayer } from "@/lib/fpl-types"
import { PlayerImage } from "@/components/player-image"
import { useLanguage } from "@/components/language-provider"
import { cn } from "@/lib/utils"

interface TransferSimulatorProps {
  squad: SquadPlayer[]
  allPlayers: PlayerRecommendation[]
  pendingSwaps: SimulatedSwap[]
  onAddSwap: (swap: SimulatedSwap) => void
  onRemoveSwap: (index: number) => void
  onReset: () => void
  onConfirm: () => void
  remainingBank: number
  newTeamValue: number
  pointsCost: number
  selectedOutPlayer: SquadPlayer | null
  onSelectOutPlayer: (p: SquadPlayer | null) => void
}

export function TransferSimulator({
  squad,
  allPlayers,
  pendingSwaps,
  onAddSwap,
  onRemoveSwap,
  onReset,
  onConfirm,
  remainingBank,
  newTeamValue,
  pointsCost,
  selectedOutPlayer,
  onSelectOutPlayer,
}: TransferSimulatorProps) {
  const { t } = useLanguage()
  const [searchInQuery, setSearchInQuery] = React.useState("")
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null)

  // Max affordable price for incoming player = remainingBank + selectedOutPlayer.price
  const maxAffordablePrice = React.useMemo(() => {
    if (!selectedOutPlayer) return remainingBank
    return remainingBank + selectedOutPlayer.price
  }, [remainingBank, selectedOutPlayer])

  // Filter available IN players strictly matching position and affordable budget
  const availableInPlayers = React.useMemo(() => {
    if (!selectedOutPlayer) return []
    const q = searchInQuery.toLowerCase().trim()
    const targetPos = selectedOutPlayer.position

    return allPlayers
      .filter((p) => {
        const inPos = (p.position as string) === "GK" ? "GKP" : p.position
        const outPos = (targetPos as string) === "GK" ? "GKP" : targetPos
        if (inPos !== outPos) return false

        // Exclude players already in squad or pending
        if (squad.some((sq) => sq.id === p.id)) return false
        if (pendingSwaps.some((s) => s.playerIn.id === p.id)) return false

        // Search query
        if (q && !p.webName.toLowerCase().includes(q) && !p.fullName.toLowerCase().includes(q)) {
          return false
        }

        return true
      })
      .slice(0, 30)
  }, [selectedOutPlayer, allPlayers, squad, pendingSwaps, searchInQuery])

  // Simple expected points heuristic delta: (In form * 0.7 + difficulty factor) - (Out form * 0.7 + difficulty factor)
  const calcExpectedPtsDelta = (outP: SquadPlayer, inP: PlayerRecommendation) => {
    const inForm = Number(inP.form) || 0
    const outForm = Number(outP.form) || 0
    const inDiffFactor = (6 - inP.fixtureDifficulty) * 0.8
    const delta = inForm * 0.7 + inDiffFactor - outForm * 0.7
    return Number(delta.toFixed(1))
  }

  const handleSelectInPlayer = (inPlayer: PlayerRecommendation) => {
    if (!selectedOutPlayer) return
    setErrorMessage(null)

    // Budget check
    if (inPlayer.price > maxAffordablePrice + 0.001) {
      const diff = Number((inPlayer.price - maxAffordablePrice).toFixed(1))
      setErrorMessage(t("transfers.overBudget", { diff }))
      return
    }

    const expectedPtsDelta = calcExpectedPtsDelta(selectedOutPlayer, inPlayer)
    onAddSwap({
      playerOut: selectedOutPlayer,
      playerIn: inPlayer,
      expectedPtsDelta,
    })

    onSelectOutPlayer(null)
    setSearchInQuery("")
  }

  // Total projected points gain across all pending swaps
  const totalProjectedGain = React.useMemo(() => {
    return pendingSwaps.reduce((acc, s) => acc + s.expectedPtsDelta, 0)
  }, [pendingSwaps])

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#151c29] p-4 sm:p-5 shadow-2xl">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/8 pb-3">
        <div className="flex items-center gap-2">
          <Sparkles className="size-4 text-[#00ff87]" />
          <h3 className="text-sm font-black uppercase tracking-wider text-white">
            {t("transfers.simulator")}
          </h3>
        </div>
        {pendingSwaps.length > 0 && (
          <button
            type="button"
            onClick={onReset}
            className="text-xs font-bold text-slate-400 hover:text-red-300 transition-colors"
          >
            {t("transfers.resetCTA")}
          </button>
        )}
      </div>

      {/* Two-column swap builder */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* OUT Column */}
        <div className="flex flex-col gap-2 rounded-2xl border border-red-500/30 bg-red-500/5 p-3.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black uppercase tracking-wider text-red-400">
              {t("transfers.out")}
            </span>
            {selectedOutPlayer && (
              <button
                type="button"
                onClick={() => onSelectOutPlayer(null)}
                className="text-[10px] font-bold text-slate-400 hover:text-white"
              >
                Clear
              </button>
            )}
          </div>

          {selectedOutPlayer ? (
            <div className="flex items-center gap-3 rounded-xl border border-red-500/40 bg-red-500/10 p-3">
              <PlayerImage
                photoUrl={selectedOutPlayer.photoUrl}
                teamShortName={selectedOutPlayer.teamShort}
                playerName={selectedOutPlayer.webName}
                size="md"
                className="rounded-xl border border-white/10 shrink-0"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-black text-white">{selectedOutPlayer.webName}</p>
                <p className="text-xs text-slate-400">
                  {selectedOutPlayer.teamShort} · <span className="font-bold text-red-300">{selectedOutPlayer.position}</span>
                </p>
                <p className="text-xs font-bold text-[#00ff87]">£{selectedOutPlayer.price.toFixed(1)}m</p>
              </div>
            </div>
          ) : (
            <div className="flex min-h-[90px] items-center justify-center rounded-xl border border-dashed border-red-500/30 bg-black/20 p-4 text-center text-xs font-bold text-slate-400">
              {t("transfers.selectOut")}
            </div>
          )}
        </div>

        {/* IN Column */}
        <div className="flex flex-col gap-2 rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-3.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black uppercase tracking-wider text-[#00ff87]">
              {t("transfers.in")}
            </span>
            {selectedOutPlayer && (
              <span className="text-[10px] font-bold text-slate-400">
                {t("transfers.maxPrice", { price: maxAffordablePrice.toFixed(1) })}
              </span>
            )}
          </div>

          {selectedOutPlayer ? (
            <div className="flex flex-col gap-2">
              <div className="relative flex items-center rounded-xl border border-white/10 bg-[#0f1623] px-3 py-1.5">
                <Search className="size-3.5 shrink-0 text-slate-400 me-2" />
                <input
                  value={searchInQuery}
                  onChange={(e) => setSearchInQuery(e.target.value)}
                  placeholder={t("transfers.searchIn")}
                  className="w-full bg-transparent text-xs font-bold text-white outline-none placeholder:text-slate-500"
                />
              </div>

              {/* Candidates list */}
              <div className="max-h-[160px] overflow-y-auto divide-y divide-white/5 rounded-xl border border-white/10 bg-[#0f1623]">
                {availableInPlayers.length === 0 ? (
                  <p className="p-4 text-center text-xs text-slate-400 font-semibold">
                    No affordable {selectedOutPlayer.position} candidates found.
                  </p>
                ) : (
                  availableInPlayers.map((player) => {
                    const isAffordable = player.price <= maxAffordablePrice + 0.001
                    return (
                      <div
                        key={player.id}
                        onClick={() => isAffordable && handleSelectInPlayer(player)}
                        className={cn(
                          "flex items-center justify-between p-2 hover:bg-white/5 transition-colors cursor-pointer text-xs",
                          !isAffordable && "opacity-50 cursor-not-allowed",
                        )}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <PlayerImage
                            photoUrl={player.photoUrl}
                            teamShortName={player.teamShort}
                            playerName={player.webName}
                            size="sm"
                            className="rounded-lg shrink-0 border border-white/10"
                          />
                          <div className="min-w-0">
                            <p className="truncate font-bold text-white">{player.webName}</p>
                            <p className="text-[10px] text-slate-400">
                              {player.teamShort} · Form: {player.form}
                            </p>
                          </div>
                        </div>

                        <span
                          className={cn(
                            "tabular font-black shrink-0 ms-2",
                            isAffordable ? "text-[#00ff87]" : "text-red-400",
                          )}
                        >
                          £{player.price.toFixed(1)}m
                        </span>
                      </div>
                    )
                  })
                )}
              </div>
            </div>
          ) : (
            <div className="flex min-h-[90px] items-center justify-center rounded-xl border border-dashed border-emerald-500/30 bg-black/20 p-4 text-center text-xs font-bold text-slate-400">
              Select an outgoing player first
            </div>
          )}
        </div>
      </div>

      {/* Error / Validation message */}
      {errorMessage && (
        <div className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs font-bold text-red-300">
          <AlertTriangle className="size-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Queued Pending Swaps List */}
      {pendingSwaps.length > 0 && (
        <div className="flex flex-col gap-2 border-t border-white/10 pt-3">
          <h4 className="text-xs font-black uppercase tracking-wider text-slate-300">
            {t("transfers.pendingSwaps")} ({pendingSwaps.length})
          </h4>
          <div className="flex flex-col gap-2">
            {pendingSwaps.map((swap, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/4 p-3 text-xs"
              >
                {/* Out */}
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-[10px] font-black text-red-400">OUT</span>
                  <span className="truncate font-bold text-white">{swap.playerOut.webName}</span>
                  <span className="text-[10px] text-slate-400">£{swap.playerOut.price.toFixed(1)}m</span>
                </div>

                <ArrowRight className="size-3.5 text-slate-500 shrink-0" />

                {/* In */}
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-[10px] font-black text-[#00ff87]">IN</span>
                  <span className="truncate font-bold text-white">{swap.playerIn.webName}</span>
                  <span className="text-[10px] text-slate-400">£{swap.playerIn.price.toFixed(1)}m</span>
                </div>

                {/* Expected Pts Delta */}
                <span
                  className={cn(
                    "tabular text-xs font-black shrink-0 ms-auto",
                    swap.expectedPtsDelta >= 0 ? "text-[#00ff87]" : "text-red-400",
                  )}
                >
                  {swap.expectedPtsDelta >= 0 ? `+${swap.expectedPtsDelta}` : swap.expectedPtsDelta} pts
                </span>

                <button
                  type="button"
                  onClick={() => onRemoveSwap(idx)}
                  className="rounded-lg p-1 text-slate-400 hover:text-red-300 transition-colors shrink-0"
                >
                  <Trash2 className="size-3.5" />
                </button>
              </div>
            ))}
          </div>

          {/* Metrics Live Summary Panel */}
          <div className="grid grid-cols-3 gap-2 rounded-xl border border-white/10 bg-[#0f1623] p-3 text-center text-xs mt-1">
            <div>
              <p className="text-[10px] font-bold text-slate-400">{t("transfers.newBank")}</p>
              <p className="font-black text-[#00ff87]">£{remainingBank.toFixed(1)}m</p>
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400">{t("transfers.newValue")}</p>
              <p className="font-black text-white">£{newTeamValue.toFixed(1)}m</p>
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400">{t("transfers.projectedGain")}</p>
              <p
                className={cn(
                  "font-black tabular",
                  totalProjectedGain >= 0 ? "text-[#00ff87]" : "text-red-400",
                )}
              >
                {totalProjectedGain >= 0 ? `+${totalProjectedGain.toFixed(1)}` : totalProjectedGain.toFixed(1)} pts
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Action Button */}
      {pendingSwaps.length > 0 && (
        <button
          type="button"
          onClick={onConfirm}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#37003c] py-3 text-xs font-black text-white hover:bg-[#4a0050] transition-colors shadow-lg shadow-[#37003c]/40"
        >
          <CheckCircle className="size-4 text-[#00ff87]" />
          <span>{t("transfers.confirmCTA")} ({pendingSwaps.length})</span>
        </button>
      )}
    </div>
  )
}

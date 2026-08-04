"use client"

import * as React from "react"
import { ArrowLeftRight } from "lucide-react"
import type { PlayerRecommendation, SimulatedSwap, SquadPlayer, TeamSummary, TransferHistoryData } from "@/lib/fpl-types"
import { TransferStatusBar } from "@/components/transfers/transfer-status-bar"
import { ChipStatusPanel } from "@/components/transfers/chip-status-panel"
import { SquadTransferList } from "@/components/transfers/squad-transfer-list"
import { TransferSimulator } from "@/components/transfers/transfer-simulator"
import { TransferHistoryList } from "@/components/transfers/transfer-history-list"
import { ConfirmModal } from "@/components/transfers/confirm-modal"
import { useLanguage } from "@/components/language-provider"

interface TransfersPageProps {
  team: TeamSummary
}

export function TransfersPage({ team }: TransfersPageProps) {
  const { t } = useLanguage()
  const [allPlayers, setAllPlayers] = React.useState<PlayerRecommendation[]>([])
  const [historyData, setHistoryData] = React.useState<TransferHistoryData | null>(null)
  const [loadingHistory, setLoadingHistory] = React.useState(true)

  const [pendingSwaps, setPendingSwaps] = React.useState<SimulatedSwap[]>([])
  const [simulatedChip, setSimulatedChip] = React.useState<"none" | "wildcard" | "freehit">("none")
  const [selectedOutPlayer, setSelectedOutPlayer] = React.useState<SquadPlayer | null>(null)
  const [showConfirmModal, setShowConfirmModal] = React.useState(false)

  // Fetch available players list for simulator search
  React.useEffect(() => {
    let alive = true
    fetch("/api/player-assistant")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!alive || !data?.players) return
        setAllPlayers(data.players)
      })
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [])

  // Fetch transfer history for current team
  React.useEffect(() => {
    let alive = true
    setLoadingHistory(true)
    fetch(`/api/transfers?teamId=${team.entryId}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!alive) return
        if (data) setHistoryData(data)
        setLoadingHistory(false)
      })
      .catch(() => {
        if (alive) setLoadingHistory(false)
      })
    return () => {
      alive = false
    }
  }, [team.entryId])

  // Calculate live bank balance
  const remainingBank = React.useMemo(() => {
    const netCost = pendingSwaps.reduce(
      (sum, s) => sum + (s.playerIn.price - s.playerOut.price),
      0,
    )
    return Number((team.bank - netCost).toFixed(1))
  }, [team.bank, pendingSwaps])

  // Calculate live team value
  const newTeamValue = React.useMemo(() => {
    const netCost = pendingSwaps.reduce(
      (sum, s) => sum + (s.playerIn.price - s.playerOut.price),
      0,
    )
    return Number((team.teamValue + netCost).toFixed(1))
  }, [team.teamValue, pendingSwaps])

  // Calculate points cost impact
  const pointsCost = React.useMemo(() => {
    if (simulatedChip === "wildcard" || simulatedChip === "freehit") return 0
    const extraTransfers = Math.max(0, pendingSwaps.length - team.freeTransfers)
    return extraTransfers * 4
  }, [pendingSwaps.length, team.freeTransfers, simulatedChip])

  const handleAddSwap = (swap: SimulatedSwap) => {
    setPendingSwaps((prev) => [...prev, swap])
  }

  const handleRemoveSwap = (index: number) => {
    setPendingSwaps((prev) => prev.filter((_, i) => i !== index))
  }

  const handleReset = () => {
    setPendingSwaps([])
    setSelectedOutPlayer(null)
  }

  const handleConfirmAction = () => {
    if (pointsCost > 0) {
      setShowConfirmModal(true)
    } else {
      // Direct confirm if 0 points cost
      alert("Transfers confirmed in simulator!")
      setPendingSwaps([])
    }
  }

  const handleModalProceed = () => {
    alert("Transfers confirmed in simulator!")
    setPendingSwaps([])
  }

  const handleToggleSimulatedChip = (chipName: "wildcard" | "freehit") => {
    setSimulatedChip((prev) => (prev === chipName ? "none" : chipName))
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Page Header */}
      <div>
        <p className="text-[11px] font-black uppercase tracking-[0.16em] text-[#00ff87]">
          {t("transfers.title")}
        </p>
        <h2 className="mt-0.5 text-2xl font-black tracking-tight text-white flex items-center gap-2">
          <ArrowLeftRight className="size-6 text-[#00ff87]" aria-hidden="true" />
          {t("transfers.title")}
        </h2>
      </div>

      {/* Transfer Status Bar */}
      <TransferStatusBar
        freeTransfers={team.freeTransfers}
        pendingCount={pendingSwaps.length}
        pointsCost={pointsCost}
        teamValue={newTeamValue}
        bank={remainingBank}
        activeChipName={
          simulatedChip === "wildcard"
            ? "Wildcard"
            : simulatedChip === "freehit"
            ? "Free Hit"
            : null
        }
      />

      {/* Chip Status Panel */}
      <ChipStatusPanel
        chips={team.chips}
        simulatedChip={simulatedChip}
        onToggleSimulatedChip={handleToggleSimulatedChip}
      />

      {/* Grid: Squad Overview (Left) + Transfer Simulator (Right) */}
      <div className="grid gap-6 lg:grid-cols-[1fr_1.3fr] lg:items-start">
        <SquadTransferList
          squad={team.starters.concat(team.bench)}
          queuedOutIds={pendingSwaps.map((s) => s.playerOut.id)}
          onSelectOut={(player) => setSelectedOutPlayer(player)}
        />

        <TransferSimulator
          squad={team.starters.concat(team.bench)}
          allPlayers={allPlayers}
          pendingSwaps={pendingSwaps}
          onAddSwap={handleAddSwap}
          onRemoveSwap={handleRemoveSwap}
          onReset={handleReset}
          onConfirm={handleConfirmAction}
          remainingBank={remainingBank}
          newTeamValue={newTeamValue}
          pointsCost={pointsCost}
          selectedOutPlayer={selectedOutPlayer}
          onSelectOutPlayer={setSelectedOutPlayer}
        />
      </div>

      {/* Transfer History */}
      <TransferHistoryList data={historyData} loading={loadingHistory} />

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <ConfirmModal
          swaps={pendingSwaps}
          pointsCost={pointsCost}
          onConfirm={handleModalProceed}
          onClose={() => setShowConfirmModal(false)}
        />
      )}
    </div>
  )
}

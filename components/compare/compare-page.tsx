"use client"

import * as React from "react"
import { BarChart3, Users } from "lucide-react"
import type { ComparePlayerDetail, PlayerRecommendation } from "@/lib/fpl-types"
import { PlayerPicker } from "@/components/compare/player-picker"
import { StatsTable } from "@/components/compare/stats-table"
import { TrendChart } from "@/components/compare/trend-chart"
import { VerdictCard } from "@/components/compare/verdict-card"
import { useLanguage } from "@/components/language-provider"

interface ComparePageProps {
  initialPlayerIds?: number[]
}

export function ComparePage({ initialPlayerIds = [] }: ComparePageProps) {
  const { t } = useLanguage()
  const [allPlayers, setAllPlayers] = React.useState<PlayerRecommendation[]>([])
  const [selectedSlots, setSelectedSlots] = React.useState<(PlayerRecommendation | null)[]>([null, null, null])
  const [comparedDetails, setComparedDetails] = React.useState<ComparePlayerDetail[]>([])
  const [loadingDetails, setLoadingDetails] = React.useState(false)
  const [errorDetails, setErrorDetails] = React.useState<string | null>(null)

  // Fetch available players list for picker dropdown
  React.useEffect(() => {
    let alive = true
    fetch("/api/player-assistant")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!alive || !data?.players) return
        const playersList: PlayerRecommendation[] = data.players
        setAllPlayers(playersList)

        // Pre-fill initial IDs if provided
        if (initialPlayerIds.length > 0) {
          const initialMap = initialPlayerIds.map(
            (id) => playersList.find((p) => p.id === id) ?? null,
          )
          setSelectedSlots([initialMap[0] ?? null, initialMap[1] ?? null, initialMap[2] ?? null])
        } else if (playersList.length >= 2) {
          // Default pre-select top 2 players for quick preview if empty
          setSelectedSlots([playersList[0], playersList[1], null])
        }
      })
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [])

  // Active selected player IDs
  const activeIds = React.useMemo(
    () => selectedSlots.filter((p): p is PlayerRecommendation => p !== null).map((p) => p.id),
    [selectedSlots],
  )

  // Fetch comparison details whenever active IDs change
  React.useEffect(() => {
    if (activeIds.length === 0) {
      setComparedDetails([])
      setLoadingDetails(false)
      setErrorDetails(null)
      return
    }

    let alive = true
    setLoadingDetails(true)
    setErrorDetails(null)

    fetch(`/api/compare?ids=${activeIds.join(",")}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!alive) return
        if (data?.players) {
          setComparedDetails(data.players)
        } else {
          setErrorDetails(t("compare.loadingError"))
        }
        setLoadingDetails(false)
      })
      .catch(() => {
        if (alive) {
          setErrorDetails(t("compare.loadingError"))
          setLoadingDetails(false)
        }
      })

    return () => {
      alive = false
    }
  }, [activeIds.join(",")])

  const handleAddPlayer = (slotIndex: number, player: PlayerRecommendation) => {
    setSelectedSlots((prev) => {
      const next = [...prev]
      next[slotIndex] = player
      return next
    })
  }

  const handleRemovePlayer = (slotIndex: number) => {
    setSelectedSlots((prev) => {
      const next = [...prev]
      next[slotIndex] = null
      return next
    })
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div>
        <p className="text-[11px] font-black uppercase tracking-[0.16em] text-[#00ff87]">
          {t("compare.title")}
        </p>
        <h2 className="mt-0.5 text-2xl font-black tracking-tight text-white flex items-center gap-2">
          <BarChart3 className="size-6 text-[#00ff87]" aria-hidden="true" />
          {t("compare.title")}
        </h2>
      </div>

      {/* Player Selector (3 slots) */}
      <PlayerPicker
        players={allPlayers}
        selected={selectedSlots}
        onAdd={handleAddPlayer}
        onRemove={handleRemovePlayer}
      />

      {/* Empty State */}
      {activeIds.length === 0 && (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-white/10 bg-[#151c29] p-10 text-center">
          <span className="flex size-14 items-center justify-center rounded-2xl bg-[#37003c]/20 text-purple-400">
            <Users className="size-7 text-purple-400" aria-hidden="true" />
          </span>
          <div>
            <h3 className="text-lg font-black text-white">{t("compare.emptyTitle")}</h3>
            <p className="mt-1 max-w-sm text-sm text-slate-400">{t("compare.emptyDetail")}</p>
          </div>
        </div>
      )}

      {/* Loading Skeleton */}
      {loadingDetails && (
        <div className="flex flex-col gap-4 animate-pulse">
          <div className="h-20 rounded-2xl bg-[#151c29] border border-white/10" />
          <div className="h-64 rounded-2xl bg-[#151c29] border border-white/10" />
          <div className="h-56 rounded-2xl bg-[#151c29] border border-white/10" />
        </div>
      )}

      {/* Error state */}
      {!loadingDetails && errorDetails && (
        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-center text-sm font-bold text-red-300">
          {errorDetails}
        </div>
      )}

      {/* Comparison Content */}
      {!loadingDetails && !errorDetails && comparedDetails.length > 0 && (
        <div className="flex flex-col gap-6">
          {/* Quick Verdict */}
          <VerdictCard players={comparedDetails} />

          {/* Key Stats Table */}
          <StatsTable players={comparedDetails} />

          {/* Trend Chart */}
          <TrendChart players={comparedDetails} />
        </div>
      )}
    </div>
  )
}

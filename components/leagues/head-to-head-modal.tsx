"use client"

import * as React from "react"
import { Swords, X, RefreshCw, Trophy, Shield, Sparkles } from "lucide-react"
import type { LeagueStandingMember, RivalComparisonData, SquadPlayer, TeamSummary } from "@/lib/fpl-types"
import { PitchView } from "@/components/dashboard/pitch-view"
import { PlayerImage } from "@/components/player-image"
import { useLanguage } from "@/components/language-provider"
import { cn } from "@/lib/utils"

interface HeadToHeadModalProps {
  userTeam: TeamSummary
  rivalMember: LeagueStandingMember
  onClose: () => void
}

export function HeadToHeadModal({ userTeam, rivalMember, onClose }: HeadToHeadModalProps) {
  const { t } = useLanguage()
  const [rivalData, setRivalData] = React.useState<RivalComparisonData | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [activeTab, setActiveTab] = React.useState<"pitch" | "differentials">("pitch")
  const [pitchSide, setPitchSide] = React.useState<"you" | "rival">("you")

  React.useEffect(() => {
    let alive = true
    setLoading(true)
    setError(null)

    fetch(`/api/rival?entry=${rivalMember.entry}&gw=${userTeam.gameweek}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!alive) return
        if (data) setRivalData(data)
        else setError("Could not load rival squad data.")
        setLoading(false)
      })
      .catch(() => {
        if (alive) {
          setError("Could not load rival squad data.")
          setLoading(false)
        }
      })

    return () => {
      alive = false
    }
  }, [rivalMember.entry, userTeam.gameweek])

  // Shared vs unique players calculation
  const userStarters = userTeam.starters
  const rivalStarters = rivalData?.rivalStarters ?? []

  const sharedPlayerIds = React.useMemo(() => {
    const rivalIds = new Set(rivalStarters.map((p) => p.id))
    return userStarters.filter((p) => rivalIds.has(p.id))
  }, [userStarters, rivalStarters])

  const uniqueUserPlayers = React.useMemo(() => {
    const rivalIds = new Set(rivalStarters.map((p) => p.id))
    return userStarters.filter((p) => !rivalIds.has(p.id))
  }, [userStarters, rivalStarters])

  const uniqueRivalPlayers = React.useMemo(() => {
    const userIds = new Set(userStarters.map((p) => p.id))
    return rivalStarters.filter((p) => !userIds.has(p.id))
  }, [userStarters, rivalStarters])

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 overflow-y-auto"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="w-full max-w-4xl rounded-2xl border border-[#37003c]/40 bg-[#0f1623] shadow-2xl p-5 flex flex-col gap-5 max-h-[90vh] overflow-y-auto animate-rise">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div className="flex items-center gap-2.5">
            <span className="flex size-10 items-center justify-center rounded-xl bg-[#37003c] text-purple-300 border border-[#37003c]/50 shadow-md">
              <Swords className="size-5" />
            </span>
            <div>
              <h3 className="text-base font-black text-white">{t("miniLeague.h2hTitle")}</h3>
              <p className="text-xs font-semibold text-slate-400">
                {userTeam.teamName} vs {rivalMember.entryName} ({rivalMember.playerName})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:text-white transition-colors"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex flex-col items-center justify-center gap-3 py-12 text-slate-400">
            <RefreshCw className="size-6 animate-spin text-purple-400" />
            <p className="text-xs font-bold">Loading rival squad details…</p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-6 text-center text-xs font-bold text-red-300">
            {error}
          </div>
        )}

        {/* Loaded Content */}
        {!loading && !error && rivalData && (
          <div className="flex flex-col gap-5">
            {/* Quick Stat Comparison Bar */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 rounded-xl border border-white/10 bg-[#151c29] p-3 text-center text-xs">
              <div>
                <p className="text-[10px] font-bold text-slate-400">GW Points</p>
                <div className="flex items-center justify-center gap-2 font-black mt-0.5">
                  <span className="text-[#00ff87]">{userTeam.gameweekPoints}</span>
                  <span className="text-slate-600">vs</span>
                  <span className="text-purple-300">{rivalData.rivalGameweekPoints}</span>
                </div>
              </div>

              <div>
                <p className="text-[10px] font-bold text-slate-400">Total Points</p>
                <div className="flex items-center justify-center gap-2 font-black mt-0.5">
                  <span className="text-[#00ff87]">{userTeam.totalPoints}</span>
                  <span className="text-slate-600">vs</span>
                  <span className="text-purple-300">{rivalData.rivalTotalPoints}</span>
                </div>
              </div>

              <div>
                <p className="text-[10px] font-bold text-slate-400">Team Value</p>
                <div className="flex items-center justify-center gap-2 font-black mt-0.5">
                  <span className="text-white">£{userTeam.teamValue.toFixed(1)}m</span>
                  <span className="text-slate-600">vs</span>
                  <span className="text-white">£{rivalData.rivalTeamValue.toFixed(1)}m</span>
                </div>
              </div>

              <div>
                <p className="text-[10px] font-bold text-slate-400">Captain Pick</p>
                <div className="flex items-center justify-center gap-1 font-bold text-white text-[11px] mt-0.5">
                  <span className="text-amber-400 truncate max-w-[70px]">
                    {userTeam.starters.find((p) => p.isCaptain)?.webName || "—"}
                  </span>
                  <span className="text-slate-600">vs</span>
                  <span className="text-purple-300 truncate max-w-[70px]">
                    {rivalData.rivalCaptain?.webName || "—"}
                  </span>
                </div>
              </div>
            </div>

            {/* View Mode Toggle */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex rounded-xl border border-white/10 bg-[#151c29] p-1">
                <button
                  type="button"
                  onClick={() => setActiveTab("pitch")}
                  className={cn(
                    "rounded-lg px-3 py-1.5 text-xs font-black tracking-wide transition-all",
                    activeTab === "pitch" ? "bg-[#37003c] text-white shadow-md" : "text-slate-400 hover:text-white",
                  )}
                >
                  Pitch XI View
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("differentials")}
                  className={cn(
                    "rounded-lg px-3 py-1.5 text-xs font-black tracking-wide transition-all",
                    activeTab === "differentials" ? "bg-[#37003c] text-white shadow-md" : "text-slate-400 hover:text-white",
                  )}
                >
                  Differentials Breakdown
                </button>
              </div>

              {activeTab === "pitch" && (
                <div className="inline-flex rounded-xl border border-white/10 bg-[#151c29] p-1 ms-auto">
                  <button
                    type="button"
                    onClick={() => setPitchSide("you")}
                    className={cn(
                      "rounded-lg px-3 py-1 text-xs font-black transition-all",
                      pitchSide === "you" ? "bg-[#00ff87] text-[#0a111a]" : "text-slate-400 hover:text-white",
                    )}
                  >
                    You ({userTeam.teamName})
                  </button>
                  <button
                    type="button"
                    onClick={() => setPitchSide("rival")}
                    className={cn(
                      "rounded-lg px-3 py-1 text-xs font-black transition-all",
                      pitchSide === "rival" ? "bg-purple-500 text-white" : "text-slate-400 hover:text-white",
                    )}
                  >
                    Rival ({rivalMember.entryName})
                  </button>
                </div>
              )}
            </div>

            {/* Tab 1: Pitch XI View */}
            {activeTab === "pitch" && (
              <div className="flex flex-col gap-3">
                {pitchSide === "you" ? (
                  <PitchView starters={userTeam.starters} bench={userTeam.bench} formation={userTeam.formation} />
                ) : (
                  <PitchView
                    starters={rivalData.rivalStarters}
                    bench={rivalData.rivalBench}
                    formation="4-3-3"
                  />
                )}
              </div>
            )}

            {/* Tab 2: Differentials Breakdown */}
            {activeTab === "differentials" && (
              <div className="grid gap-4 md:grid-cols-2">
                {/* Your Unique Differentials */}
                <div className="flex flex-col gap-2 rounded-xl border border-[#00ff87]/30 bg-[#00ff87]/5 p-3.5">
                  <h4 className="text-xs font-black uppercase tracking-wider text-[#00ff87] flex items-center gap-1.5">
                    <Sparkles className="size-3.5" />
                    Your Unique Differentials ({uniqueUserPlayers.length})
                  </h4>
                  <div className="divide-y divide-white/5 max-h-[220px] overflow-y-auto">
                    {uniqueUserPlayers.map((p) => (
                      <div key={p.id} className="flex items-center justify-between py-2 text-xs">
                        <div className="flex items-center gap-2">
                          <PlayerImage photoUrl={p.photoUrl} teamShortName={p.teamShort} playerName={p.webName} size="sm" className="rounded-lg shrink-0" />
                          <div>
                            <p className="font-bold text-white">{p.webName}</p>
                            <p className="text-[10px] text-slate-400">{p.teamShort} · {p.position}</p>
                          </div>
                        </div>
                        <span className="font-black text-[#00ff87]">{p.points} pts</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Rival's Unique Differentials */}
                <div className="flex flex-col gap-2 rounded-xl border border-purple-500/30 bg-purple-500/5 p-3.5">
                  <h4 className="text-xs font-black uppercase tracking-wider text-purple-300 flex items-center gap-1.5">
                    <Shield className="size-3.5" />
                    Rival&apos;s Unique Differentials ({uniqueRivalPlayers.length})
                  </h4>
                  <div className="divide-y divide-white/5 max-h-[220px] overflow-y-auto">
                    {uniqueRivalPlayers.map((p) => (
                      <div key={p.id} className="flex items-center justify-between py-2 text-xs">
                        <div className="flex items-center gap-2">
                          <PlayerImage photoUrl={p.photoUrl} teamShortName={p.teamShort} playerName={p.webName} size="sm" className="rounded-lg shrink-0" />
                          <div>
                            <p className="font-bold text-white">{p.webName}</p>
                            <p className="text-[10px] text-slate-400">{p.teamShort} · {p.position}</p>
                          </div>
                        </div>
                        <span className="font-black text-purple-300">{p.points} pts</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

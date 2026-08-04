"use client"

import * as React from "react"
import { Trophy, RefreshCw, AlertTriangle } from "lucide-react"
import type {
  MiniLeague,
  LeagueStandingsData,
  LeagueStandingMember,
  TeamSummary,
} from "@/lib/fpl-types"
import { LeagueSelector } from "@/components/leagues/league-selector"
import { LeagueStandingsTable } from "@/components/leagues/league-standings-table"
import { HeadToHeadModal } from "@/components/leagues/head-to-head-modal"
import { GameweekHighlights, GameweekHighlightsSkeleton } from "@/components/leagues/gameweek-highlights"
import { useLanguage } from "@/components/language-provider"

interface MiniLeaguePageProps {
  team: TeamSummary
}

export function MiniLeaguePage({ team }: MiniLeaguePageProps) {
  const { t } = useLanguage()

  // All leagues: start from the user's leagues, allow joining extra ones
  const [leagues, setLeagues] = React.useState<MiniLeague[]>(team.leagues ?? [])
  const [selectedLeagueId, setSelectedLeagueId] = React.useState<number | null>(
    team.leagues?.[0]?.id ?? null,
  )

  // Standings data cache per league
  const [standingsCache, setStandingsCache] = React.useState<Record<number, LeagueStandingsData>>(
    {},
  )
  const [loadingLeague, setLoadingLeague] = React.useState(false)
  const [leagueError, setLeagueError] = React.useState<string | null>(null)

  // H2H modal state
  const [h2hRival, setH2hRival] = React.useState<LeagueStandingMember | null>(null)

  // Fetch standings whenever selectedLeagueId changes
  React.useEffect(() => {
    if (!selectedLeagueId) return
    // Use cache if already loaded
    if (standingsCache[selectedLeagueId]) return

    let alive = true
    setLoadingLeague(true)
    setLeagueError(null)

    fetch(
      `/api/league?id=${selectedLeagueId}&userEntry=${team.entryId}`,
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((data: LeagueStandingsData | null) => {
        if (!alive) return
        if (data) {
          setStandingsCache((prev) => ({ ...prev, [selectedLeagueId]: data }))
        } else {
          setLeagueError("Could not load league standings. Please try again.")
        }
        setLoadingLeague(false)
      })
      .catch(() => {
        if (alive) {
          setLeagueError("Could not load league standings. Please try again.")
          setLoadingLeague(false)
        }
      })

    return () => {
      alive = false
    }
  }, [selectedLeagueId, team.entryId])

  const handleJoinCustomLeague = (id: number) => {
    // Avoid duplicates
    if (leagues.some((l) => l.id === id)) {
      setSelectedLeagueId(id)
      return
    }
    const newLeague: MiniLeague = { id, name: `League ${id}`, rank: null, lastRank: null, total: null }
    setLeagues((prev) => [...prev, newLeague])
    setSelectedLeagueId(id)
  }

  const currentStandings = selectedLeagueId ? standingsCache[selectedLeagueId] ?? null : null

  // Resolve the name from actual standings once loaded
  React.useEffect(() => {
    if (!currentStandings) return
    setLeagues((prev) =>
      prev.map((l) =>
        l.id === currentStandings.leagueId ? { ...l, name: currentStandings.leagueName } : l,
      ),
    )
  }, [currentStandings])

  return (
    <div className="flex flex-col gap-6">
      {/* Page Header */}
      <div>
        <p className="text-[11px] font-black uppercase tracking-[0.16em] text-[#00ff87]">
          {t("nav.miniLeague")}
        </p>
        <h2 className="mt-0.5 text-2xl font-black tracking-tight text-white flex items-center gap-2">
          <Trophy className="size-6 text-yellow-400" aria-hidden="true" />
          {t("miniLeague.title")}
        </h2>
      </div>

      {/* No leagues at all → onboarding prompt */}
      {leagues.length === 0 && (
        <div className="flex flex-col items-center gap-5 rounded-2xl border border-white/10 bg-[#151c29] p-10 text-center shadow-2xl">
          <span className="flex size-16 items-center justify-center rounded-2xl bg-[#37003c]/20 text-yellow-400 shadow-inner">
            <Trophy className="size-8" aria-hidden="true" />
          </span>
          <div className="max-w-sm">
            <h3 className="text-lg font-black text-white">{t("miniLeague.onboardingTitle")}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              {t("miniLeague.onboardingBody")}
            </p>
          </div>
          <details className="w-full max-w-sm rounded-xl border border-white/10 bg-[#0f1623] text-start">
            <summary className="cursor-pointer px-4 py-3 text-xs font-bold text-slate-300 hover:text-white transition-colors">
              {t("miniLeague.whereFindId")}
            </summary>
            <p className="px-4 pb-3 text-xs leading-relaxed text-slate-400">
              {t("miniLeague.whereFindIdBody")}
            </p>
          </details>
          {/* inline join prompt when no leagues */}
          <button
            type="button"
            onClick={() => {
              const id = Number(prompt("Enter League ID (e.g. 123456):"))
              if (Number.isInteger(id) && id > 0) handleJoinCustomLeague(id)
            }}
            className="flex items-center gap-2 rounded-2xl bg-[#37003c] px-5 py-2.5 text-sm font-black text-white hover:bg-[#4a0050] transition-colors shadow-lg"
          >
            <Trophy className="size-4 text-yellow-400" />
            + Join a League
          </button>
        </div>
      )}

      {/* League Selector */}
      {leagues.length > 0 && (
        <LeagueSelector
          leagues={leagues}
          selectedLeagueId={selectedLeagueId}
          onSelectLeague={setSelectedLeagueId}
          onJoinCustomLeague={handleJoinCustomLeague}
        />
      )}

      {/* Loading Skeleton */}
      {loadingLeague && (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-white/10 bg-[#151c29] py-16 shadow-2xl">
          <RefreshCw className="size-6 animate-spin text-purple-400" aria-hidden="true" />
          <p className="text-xs font-bold text-slate-400">Loading league standings…</p>
        </div>
      )}

      {/* Error State */}
      {!loadingLeague && leagueError && (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-red-500/30 bg-red-500/10 p-8 text-center shadow-2xl">
          <AlertTriangle className="size-8 text-red-400" aria-hidden="true" />
          <p className="text-sm font-bold text-red-300">{leagueError}</p>
          <button
            type="button"
            onClick={() => {
              if (selectedLeagueId) {
                setStandingsCache((prev) => {
                  const copy = { ...prev }
                  delete copy[selectedLeagueId]
                  return copy
                })
              }
            }}
            className="flex items-center gap-1.5 rounded-xl border border-red-500/30 bg-red-500/15 px-4 py-2 text-xs font-bold text-red-300 hover:bg-red-500/25 transition-colors"
          >
            <RefreshCw className="size-3.5" />
            Retry
          </button>
        </div>
      )}

      {/* Gameweek Highlights — skeleton while loading, real cards when data ready */}
      {leagues.length > 0 && loadingLeague && <GameweekHighlightsSkeleton />}
      {!loadingLeague && !leagueError && currentStandings && (
        <GameweekHighlights
          standings={currentStandings}
          team={team}
          onViewSquad={setH2hRival}
        />
      )}

      {/* Standings Table */}
      {!loadingLeague && !leagueError && currentStandings && (
        <LeagueStandingsTable
          data={currentStandings}
          onSelectMemberForCompare={setH2hRival}
        />
      )}

      {/* H2H Modal */}
      {h2hRival && (
        <HeadToHeadModal
          userTeam={team}
          rivalMember={h2hRival}
          onClose={() => setH2hRival(null)}
        />
      )}
    </div>
  )
}

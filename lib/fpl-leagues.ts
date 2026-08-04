import type {
  LeagueInsight,
  LeagueStandingMember,
  LeagueStandingsData,
  RivalComparisonData,
  SquadPlayer,
} from "./fpl-types"

const BASE = "https://fantasy.premierleague.com/api"
const FPL_TIMEOUT_MS = 10_000

async function fplFetch<T>(path: string, revalidate = 120): Promise<T | null> {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), FPL_TIMEOUT_MS)
  try {
    const res = await fetch(`${BASE}/${path}`, {
      signal: controller.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122 Safari/537.36",
        Accept: "application/json",
      },
      next: { revalidate },
    })
    if (!res.ok) return null
    return (await res.json()) as T
  } catch {
    return null
  } finally {
    clearTimeout(timeout)
  }
}

/* eslint-disable @typescript-eslint/no-explicit-any */

const POSITIONS: Record<number, SquadPlayer["position"]> = {
  1: "GKP",
  2: "DEF",
  3: "MID",
  4: "FWD",
}

function photoUrl(code: number | null | undefined): string {
  if (!code) return ""
  return `https://resources.premierleague.com/premierleague/photos/players/110x140/p${code}.png`
}

export async function getLeagueStandings(
  leagueId: number,
  page: number = 1,
  userEntryId?: number,
): Promise<LeagueStandingsData | null> {
  const raw = await fplFetch<any>(`leagues-classic/${leagueId}/standings/?page_standings=${page}`, 120)
  if (!raw || !raw.league || !raw.standings) return null

  const results: any[] = raw.standings.results ?? []
  const hasNext: boolean = Boolean(raw.standings.has_next)

  let userMember: LeagueStandingMember | null = null

  const members: LeagueStandingMember[] = results.map((item) => {
    const isUser = userEntryId ? item.entry === userEntryId : false
    const rankDelta =
      item.last_rank && item.rank ? item.last_rank - item.rank : null

    const member: LeagueStandingMember = {
      entry: item.entry,
      entryName: item.entry_name ?? `Team ${item.entry}`,
      playerName: item.player_name ?? "Manager",
      rank: item.rank,
      lastRank: item.last_rank ?? item.rank,
      rankDelta,
      eventTotal: item.event_total ?? 0,
      total: item.total ?? 0,
      isCurrentUser: isUser,
    }

    if (isUser) userMember = member
    return member
  })

  return {
    leagueId: raw.league.id,
    leagueName: raw.league.name ?? `League ${leagueId}`,
    adminEntry: raw.league.admin_entry ?? null,
    members,
    hasNext,
    page,
    userMember,
  }
}

export async function getRivalSquad(
  rivalEntryId: number,
  gw: number,
  userStarters: SquadPlayer[],
): Promise<RivalComparisonData | null> {
  const [entry, picksData, liveData, bootstrap] = await Promise.all([
    fplFetch<any>(`entry/${rivalEntryId}/`, 120),
    fplFetch<any>(`entry/${rivalEntryId}/event/${gw}/picks/`, 60),
    fplFetch<any>(`event/${gw}/live/`, 60),
    fplFetch<any>("bootstrap-static/", 600),
  ])

  if (!entry || !bootstrap) return null

  const elementsById = new Map<number, any>()
  for (const el of bootstrap.elements ?? []) elementsById.set(el.id, el)
  const teamsById = new Map<number, any>()
  for (const t of bootstrap.teams ?? []) teamsById.set(t.id, t)

  const liveById = new Map<number, any>()
  for (const el of liveData?.elements ?? []) liveById.set(el.id, el)

  const rawPicks: any[] = picksData?.picks ?? []

  const squad: SquadPlayer[] = rawPicks.map((pick) => {
    const el = elementsById.get(pick.element) ?? {}
    const team = teamsById.get(el.team) ?? {}
    const livePoints = liveById.get(pick.element)?.stats?.total_points ?? el.event_points ?? 0

    return {
      id: pick.element,
      webName: el.web_name ?? "Unknown",
      fullName: `${el.first_name ?? ""} ${el.second_name ?? ""}`.trim(),
      position: POSITIONS[el.element_type] ?? "MID",
      teamShort: team.short_name ?? "—",
      teamName: team.name ?? "—",
      price: (el.now_cost ?? 0) / 10,
      points: livePoints * (pick.multiplier || 1),
      multiplier: pick.multiplier ?? 1,
      isCaptain: Boolean(pick.is_captain),
      isViceCaptain: Boolean(pick.is_vice_captain),
      isBench: pick.position > 11,
      benchOrder: pick.position,
      status: el.status ?? "a",
      news: el.news ?? "",
      chanceOfPlaying: el.chance_of_playing_next_round ?? null,
      form: el.form ?? "0.0",
      pointsPerGame: el.points_per_game ?? "0.0",
      selectedBy: el.selected_by_percent ?? "0",
      totalPoints: el.total_points ?? 0,
      photoUrl: photoUrl(el.code),
      nextFixture: null,
      priceChange: el.cost_change_start ?? 0,
    }
  })

  const starters = squad.filter((p) => !p.isBench).sort((a, b) => a.benchOrder - b.benchOrder)
  const bench = squad.filter((p) => p.isBench).sort((a, b) => a.benchOrder - b.benchOrder)
  const captain = squad.find((p) => p.isCaptain) ?? null

  const userStarterIds = new Set(userStarters.map((p) => p.id))
  const rivalStarterIds = new Set(starters.map((p) => p.id))

  const sharedPlayerIds = starters.filter((p) => userStarterIds.has(p.id)).map((p) => p.id)
  const uniqueRivalPlayerIds = starters.filter((p) => !userStarterIds.has(p.id)).map((p) => p.id)
  const uniqueUserPlayerIds = userStarters.filter((p) => !rivalStarterIds.has(p.id)).map((p) => p.id)

  const gwHistory = entry.summary_event_points ?? 0

  return {
    rivalEntry: entry.id,
    rivalEntryName: entry.name ?? `Team ${entry.id}`,
    rivalPlayerName: `${entry.player_first_name ?? ""} ${entry.player_last_name ?? ""}`.trim() || "Manager",
    rivalGameweekPoints: gwHistory,
    rivalTotalPoints: entry.summary_overall_points ?? 0,
    rivalTeamValue: (entry.last_deadline_value ?? 1000) / 10,
    rivalCaptain: captain,
    rivalStarters: starters,
    rivalBench: bench,
    sharedPlayerIds,
    uniqueUserPlayerIds,
    uniqueRivalPlayerIds,
  }
}

export function generateLeagueInsights(
  userSquad: SquadPlayer[],
  standings: LeagueStandingsData,
): LeagueInsight[] {
  const insights: LeagueInsight[] = []

  if (!standings.members.length) return insights

  // Find user's rank position in standings
  const userMember = standings.members.find((m) => m.isCurrentUser) || standings.userMember

  if (userMember) {
    if (userMember.rank === 1) {
      insights.push({
        id: "top-rank",
        kind: "form",
        title: "League Leader!",
        detail: "You are currently holding 1st place in this mini-league.",
        icon: "trophy",
      })
    } else if (userMember.rankDelta && userMember.rankDelta > 0) {
      insights.push({
        id: "rank-climb",
        kind: "form",
        title: `Climbing the ranks (▲${userMember.rankDelta})`,
        detail: `You moved up ${userMember.rankDelta} position${userMember.rankDelta > 1 ? "s" : ""} this gameweek to #${userMember.rank}.`,
        icon: "sparkles",
      })
    }
  }

  // Key user differentials (e.g. Salah, Haaland, Palmer)
  const keyPlayers = userSquad.filter((p) => Number(p.selectedBy) >= 25 && !p.isBench)
  if (keyPlayers.length > 0) {
    const star = keyPlayers[0]
    insights.push({
      id: `diff-${star.id}`,
      kind: "differential",
      title: `${star.webName} is in your XI`,
      detail: `Owned by ${star.selectedBy}% of managers globally — a key core player for your squad.`,
      icon: "target",
    })
  }

  // Overall member count insight
  insights.push({
    id: "league-count",
    kind: "ownership",
    title: `${standings.leagueName} (${standings.members.length} members)`,
    detail: "Compare starting XIs with any rival by tapping their row in the standings.",
    icon: "users",
  })

  return insights
}

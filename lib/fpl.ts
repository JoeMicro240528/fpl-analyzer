import type {
  AssistantPosition,
  CaptainPick,
  CaptainWindow,
  Chip,
  MiniLeague,
  PlayerRecommendation,
  PlayerAssistantData,
  SquadAlert,
  SquadPlayer,
  TeamSummary,
  CompareFixture,
  CompareGameweekSnapshot,
  ComparePlayerDetail,
  ComparePlayersResponse,
} from "./fpl-types"

const BASE = "https://fantasy.premierleague.com/api"
const FPL_TIMEOUT_MS = 10_000

const POSITIONS: Record<number, SquadPlayer["position"]> = {
  1: "GKP",
  2: "DEF",
  3: "MID",
  4: "FWD",
}

const ASSISTANT_POSITIONS: Record<number, AssistantPosition> = {
  1: "GK",
  2: "DEF",
  3: "MID",
  4: "FWD",
}

const CHIP_LABELS: Record<string, string> = {
  wildcard: "Wildcard",
  bboost: "Bench Boost",
  "3xc": "Triple Captain",
  freehit: "Free Hit",
  manager: "Assistant Manager",
}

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

function formatDeadline(deadline: string | null) {
  if (!deadline) return "Season not started"
  return new Date(deadline).toLocaleString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
    timeZoneName: "short",
  })
}

function detectFormation(starters: SquadPlayer[]) {
  const def = starters.filter((p) => p.position === "DEF").length
  const mid = starters.filter((p) => p.position === "MID").length
  const fwd = starters.filter((p) => p.position === "FWD").length
  return `${def}-${mid}-${fwd}`
}

function buildAlerts(squad: SquadPlayer[]): SquadAlert[] {
  const alerts: SquadAlert[] = []

  for (const p of squad) {
    if (p.status !== "a") {
      const severity: SquadAlert["severity"] =
        p.status === "i" || p.status === "u" || p.status === "n"
          ? "high"
          : (p.chanceOfPlaying ?? 100) <= 50
            ? "high"
            : "medium"
      alerts.push({
        id: `injury-${p.id}`,
        severity,
        kind: "injury",
        title: `${p.webName} — ${
          p.status === "i"
            ? "Injured"
            : p.status === "d"
              ? "Doubtful"
              : p.status === "s"
                ? "Suspended"
                : "Unavailable"
        }`,
        detail:
          p.news ||
          (p.chanceOfPlaying !== null
            ? `${p.chanceOfPlaying}% chance of playing the next round.`
            : "Check the latest team news before the deadline."),
      })
    }
  }

  for (const p of squad) {
    if (Math.abs(p.priceChange) >= 2) {
      alerts.push({
        id: `price-${p.id}`,
        severity: "low",
        kind: "price",
        title: `${p.webName} price ${p.priceChange > 0 ? "rose" : "fell"} ${
          p.priceChange > 0 ? "+" : "-"
        }£${(Math.abs(p.priceChange) / 10).toFixed(1)}m`,
        detail: `Now valued at £${p.price.toFixed(1)}m and owned by ${p.selectedBy}% of managers.`,
      })
    }
  }

  const inForm = squad
    .filter((p) => Number(p.form) >= 5 && !p.isBench)
    .sort((a, b) => Number(b.form) - Number(a.form))
    .slice(0, 2)

  for (const p of inForm) {
    alerts.push({
      id: `form-${p.id}`,
      severity: "low",
      kind: "fixture",
      title: `${p.webName} is in hot form (${p.form})`,
      detail: `${p.pointsPerGame} pts per game this season — a strong captain shout.`,
    })
  }

  return alerts.slice(0, 6)
}

export async function getTeamSummary(entryId: number): Promise<TeamSummary | null> {
  const [entry, bootstrap] = await Promise.all([
    fplFetch<any>(`entry/${entryId}/`, 60),
    fplFetch<any>("bootstrap-static/", 600),
  ])

  if (!entry || !entry.id || !bootstrap) return null

  const events: any[] = bootstrap.events ?? []
  const currentEvent = events.find((e) => e.is_current)
  const nextEvent = events.find((e) => e.is_next) ?? events[0]
  const activeEvent = currentEvent ?? nextEvent
  const seasonStarted = Boolean(currentEvent)
  const gwId: number = activeEvent?.id ?? 1

  const [history, picks] = await Promise.all([
    fplFetch<any>(`entry/${entryId}/history/`, 120),
    seasonStarted ? fplFetch<any>(`entry/${entryId}/event/${gwId}/picks/`, 60) : Promise.resolve(null),
  ])

  const elementsById = new Map<number, any>()
  for (const el of bootstrap.elements ?? []) elementsById.set(el.id, el)
  const teamsById = new Map<number, any>()
  for (const t of bootstrap.teams ?? []) teamsById.set(t.id, t)

  const liveData = seasonStarted ? await fplFetch<any>(`event/${gwId}/live/`, 60) : null
  const liveById = new Map<number, any>()
  for (const el of liveData?.elements ?? []) liveById.set(el.id, el)

  const fixtures = seasonStarted ? null : await fplFetch<any[]>(`fixtures/?event=${gwId}`, 600)
  const nextOpponentByTeam = new Map<number, string>()
  for (const f of fixtures ?? []) {
    const home = teamsById.get(f.team_h)?.short_name
    const away = teamsById.get(f.team_a)?.short_name
    if (home && away) {
      nextOpponentByTeam.set(f.team_h, `${away} (H)`)
      nextOpponentByTeam.set(f.team_a, `${home} (A)`)
    }
  }

  let rawPicks: any[] = picks?.picks ?? []
  let isProjected = false

  // Pre-season the official API publishes no lineup, so we build a projected XI
  // from the highest-scoring eligible players and flag it clearly in the UI.
  if (rawPicks.length === 0) {
    const byPosition = (type: number, count: number) =>
      (bootstrap.elements ?? [])
        .filter((el: any) => el.element_type === type && el.status !== "u")
        .sort((a: any, b: any) => b.total_points - a.total_points)
        .slice(0, count)

    const projected = [
      ...byPosition(1, 2),
      ...byPosition(2, 5),
      ...byPosition(3, 5),
      ...byPosition(4, 3),
    ]

    const order = [
      projected[0],
      ...projected.slice(2, 6),
      ...projected.slice(7, 11),
      ...projected.slice(12, 14),
      projected[1],
      projected[6],
      projected[11],
      projected[14],
    ].filter(Boolean)

    rawPicks = order.map((el: any, index: number) => ({
      element: el.id,
      position: index + 1,
      multiplier: index === 0 ? 1 : 1,
      is_captain: index === 9,
      is_vice_captain: index === 10,
    }))
    isProjected = true
  }

  const squad: SquadPlayer[] = rawPicks.map((pick) => {
    const el = elementsById.get(pick.element) ?? {}
    const team = teamsById.get(el.team) ?? {}
    const livePoints = isProjected
      ? (el.total_points ?? 0)
      : (liveById.get(pick.element)?.stats?.total_points ?? el.event_points ?? 0)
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
      photoUrl: el.code
        ? `https://resources.premierleague.com/premierleague/photos/players/110x140/p${el.code}.png`
        : "",
      nextFixture: nextOpponentByTeam.get(el.team) ?? null,
      priceChange: el.cost_change_start ?? 0,
    }
  })

  const starters = squad.filter((p) => !p.isBench).sort((a, b) => a.benchOrder - b.benchOrder)
  const bench = squad.filter((p) => p.isBench).sort((a, b) => a.benchOrder - b.benchOrder)

  const usedChips: any[] = history?.chips ?? []
  const chipDefs: any[] = (bootstrap.chips ?? []).filter((c: any) => c.chip_type !== "transfer" || true)
  const chipNames =
    chipDefs.length > 0
      ? Array.from(new Set(chipDefs.map((c: any) => c.name)))
      : ["wildcard", "bboost", "3xc", "freehit"]

  const chips: Chip[] = chipNames.map((name: string) => {
    const used = usedChips.find((c) => c.name === name)
    return {
      name,
      label: CHIP_LABELS[name] ?? name,
      used: Boolean(used),
      usedInEvent: used?.event ?? null,
    }
  })

  const currentHistory: any[] = history?.current ?? []
  const thisGw = currentHistory.find((h) => h.event === gwId)
  const prevGw = currentHistory.find((h) => h.event === gwId - 1)

  const overallRank = entry.summary_overall_rank ?? thisGw?.overall_rank ?? null
  const lastOverallRank = prevGw?.overall_rank ?? null

  const leagues: MiniLeague[] = (entry.leagues?.classic ?? [])
    .filter((l: any) => l.league_type === "x" || l.rank !== null || l.entry_rank)
    .slice(0, 6)
    .map((l: any) => ({
      id: l.id,
      name: l.name,
      rank: l.entry_rank ?? l.rank ?? null,
      lastRank: l.entry_last_rank ?? l.last_rank ?? null,
      total: l.rank_count ?? null,
    }))

  const summary: TeamSummary = {
    entryId: entry.id,
    teamName: entry.name ?? `Team ${entry.id}`,
    managerName: `${entry.player_first_name ?? ""} ${entry.player_last_name ?? ""}`.trim() || "Manager",
    region: entry.player_region_name ?? null,
    totalPoints: entry.summary_overall_points ?? thisGw?.total_points ?? 0,
    overallRank,
    lastOverallRank,
    rankDelta: overallRank !== null && lastOverallRank !== null ? lastOverallRank - overallRank : null,
    gameweek: gwId,
    gameweekLabel: activeEvent?.name ?? `Gameweek ${gwId}`,
    gameweekPoints: entry.summary_event_points ?? thisGw?.points ?? 0,
    averagePoints: activeEvent?.average_entry_score ?? null,
    highestPoints: activeEvent?.highest_score ?? null,
    teamValue: (thisGw?.value ?? entry.last_deadline_value ?? 1000) / 10,
    bank: (thisGw?.bank ?? entry.last_deadline_bank ?? 0) / 10,
    freeTransfers: picks?.entry_history?.event_transfers !== undefined ? Math.max(0, 1) : 1,
    transfersMade: thisGw?.event_transfers ?? 0,
    pointsHit: thisGw?.event_transfers_cost ?? 0,
    deadline: nextEvent?.deadline_time ?? null,
    deadlineLabel: formatDeadline(nextEvent?.deadline_time ?? null),
    isLive: Boolean(currentEvent && !currentEvent.finished),
    seasonStarted,
    isProjectedSquad: isProjected,
    formation: starters.length ? detectFormation(starters) : "—",
    starters,
    bench,
    chips,
    leagues,
    alerts: buildAlerts(squad),
    pastSeasons: (history?.past ?? []).slice(-5).map((s: any) => ({
      season: s.season_name,
      points: s.total_points,
      rank: s.rank ?? null,
    })),
    pointsHistory: currentHistory.map((h: any) => ({
      event: h.event,
      points: h.points,
      rank: h.overall_rank ?? null,
    })),
  }

  return summary
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

function numeric(value: unknown, fallback = 0) {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

function difficultyScore(difficulty: number) {
  const scores: Record<number, number> = {
    1: 96,
    2: 82,
    3: 58,
    4: 34,
    5: 16,
  }
  return scores[difficulty] ?? 52
}

function recommendationTier(score: number): PlayerRecommendation["recommendationTier"] {
  if (score >= 76) return "Excellent"
  if (score >= 58) return "Good"
  return "Average"
}

function buildFixtureMap(fixtures: any[] | null, teamsById: Map<number, any>) {
  const map = new Map<number, { label: string; difficulty: 1 | 2 | 3 | 4 | 5 }>()

  for (const fixture of fixtures ?? []) {
    const home = teamsById.get(fixture.team_h)?.short_name
    const away = teamsById.get(fixture.team_a)?.short_name
    if (!home || !away) continue

    map.set(fixture.team_h, {
      label: `${away} (H)`,
      difficulty: clamp(numeric(fixture.team_h_difficulty, 3), 1, 5) as 1 | 2 | 3 | 4 | 5,
    })
    map.set(fixture.team_a, {
      label: `${home} (A)`,
      difficulty: clamp(numeric(fixture.team_a_difficulty, 3), 1, 5) as 1 | 2 | 3 | 4 | 5,
    })
  }

  return map
}

function createPlayerRecommendation(el: any, teamsById: Map<number, any>, fixtureMap: Map<number, { label: string; difficulty: 1 | 2 | 3 | 4 | 5 }>): PlayerRecommendation {
  const team = teamsById.get(el.team) ?? {}
  const fixture = fixtureMap.get(el.team) ?? { label: "TBC", difficulty: 3 as const }
  const price = numeric(el.now_cost) / 10 || 4
  const form = numeric(el.form)
  const totalPoints = numeric(el.total_points)
  const selectedBy = numeric(el.selected_by_percent)
  const pointsPerGame = numeric(el.points_per_game)
  const valueScore = totalPoints > 0 ? clamp((totalPoints / price) * 3.2, 0, 100) : 0
  const positionBoost = el.element_type === 1 ? 4 : el.element_type === 2 ? 2 : 0
  const score = Math.round(
    clamp(
      form * 9 +
        pointsPerGame * 9 +
        difficultyScore(fixture.difficulty) * 0.22 +
        valueScore * 0.18 +
        clamp(selectedBy * 1.15, 0, 24) +
        positionBoost,
      18,
      98,
    ),
  )

  return {
    id: el.id,
    webName: el.web_name ?? "Unknown",
    fullName: `${el.first_name ?? ""} ${el.second_name ?? ""}`.trim(),
    position: ASSISTANT_POSITIONS[el.element_type] ?? "MID",
    teamShort: team.short_name ?? "TBC",
    teamName: team.name ?? "TBC",
    price,
    form,
    totalPoints,
    selectedBy,
    pointsPerGame,
    photoUrl: el.code
      ? `https://resources.premierleague.com/premierleague/photos/players/110x140/p${el.code}.png`
      : "",
    status: el.status ?? "a",
    news: el.news ?? "",
    nextFixture: fixture.label,
    fixtureDifficulty: fixture.difficulty,
    recommendationScore: score,
    recommendationTier: recommendationTier(score),
    valueScore: Math.round(valueScore),
  }
}

function reasonTags(player: PlayerRecommendation): CaptainPick["reasonTags"] {
  const tags: CaptainPick["reasonTags"] = []

  if (player.form >= 5.5) tags.push({ icon: "form", label: "Great form" })
  if (player.fixtureDifficulty <= 2) tags.push({ icon: "fixture", label: `Easy fixture ${player.nextFixture}` })
  if (player.selectedBy >= 20) tags.push({ icon: "safety", label: "High ownership safety" })
  if (player.pointsPerGame >= 5.5) tags.push({ icon: "ceiling", label: "High points ceiling" })

  if (tags.length === 0) tags.push({ icon: "fixture", label: "Balanced profile" })
  return tags.slice(0, 3)
}

function buildCaptainWindow(
  label: string,
  gameweek: number,
  players: PlayerRecommendation[],
): CaptainWindow {
  const candidates = players
    .filter((p) => (p.position === "MID" || p.position === "FWD") && p.status !== "u" && p.status !== "n")
    .map((p) => {
      const confidence = Math.round(
        clamp(
          p.recommendationScore * 0.48 +
            p.form * 5.5 +
            p.pointsPerGame * 4.2 +
            difficultyScore(p.fixtureDifficulty) * 0.12 +
            clamp(p.selectedBy, 0, 35) * 0.25,
          42,
          96,
        ),
      )

      return {
        ...p,
        confidence,
        reasonTags: reasonTags(p),
      }
    })
    .sort((a, b) => b.confidence - a.confidence || b.totalPoints - a.totalPoints)

  return {
    label,
    gameweek,
    recommended: candidates[0] ?? null,
    alternatives: candidates.slice(1, 4),
  }
}

export async function getPlayerAssistantData(): Promise<PlayerAssistantData | null> {
  const bootstrap = await fplFetch<any>("bootstrap-static/", 600)
  if (!bootstrap) return null

  const events: any[] = bootstrap.events ?? []
  const currentEvent = events.find((event) => event.is_current)
  const nextEvent = events.find((event) => event.is_next) ?? currentEvent ?? events[0]
  const followingEvent = events.find((event) => event.id === (nextEvent?.id ?? 0) + 1) ?? nextEvent

  const teamsById = new Map<number, any>()
  for (const team of bootstrap.teams ?? []) teamsById.set(team.id, team)

  const [currentFixtures, nextFixtures] = await Promise.all([
    nextEvent ? fplFetch<any[]>(`fixtures/?event=${nextEvent.id}`, 600) : Promise.resolve(null),
    followingEvent ? fplFetch<any[]>(`fixtures/?event=${followingEvent.id}`, 600) : Promise.resolve(null),
  ])

  const currentFixtureMap = buildFixtureMap(currentFixtures, teamsById)
  const nextFixtureMap = buildFixtureMap(nextFixtures, teamsById)

  const rawPlayers: any[] = bootstrap.elements ?? []
  const players = rawPlayers
    .filter((el) => el.element_type >= 1 && el.element_type <= 4 && numeric(el.now_cost) > 0)
    .map((el) => createPlayerRecommendation(el, teamsById, currentFixtureMap))
    .sort((a, b) => b.recommendationScore - a.recommendationScore || b.totalPoints - a.totalPoints)

  const nextPlayers = rawPlayers
    .filter((el) => el.element_type >= 1 && el.element_type <= 4 && numeric(el.now_cost) > 0)
    .map((el) => createPlayerRecommendation(el, teamsById, nextFixtureMap))

  return {
    current: buildCaptainWindow(nextEvent?.name ?? "This gameweek", nextEvent?.id ?? 1, players),
    next: buildCaptainWindow(followingEvent?.name ?? "Next gameweek", followingEvent?.id ?? (nextEvent?.id ?? 1) + 1, nextPlayers),
    players,
    teams: (bootstrap.teams ?? []).map((team: any) => ({
      id: team.id,
      name: team.name,
      shortName: team.short_name,
    })),
  }
}

function buildUpcomingFixturesForTeam(
  teamId: number,
  eventIds: number[],
  fixturesByEvent: Map<number, any[]>,
  teamsById: Map<number, any>,
  limit: number,
): CompareFixture[] {
  const out: CompareFixture[] = []

  for (const eventId of eventIds) {
    if (out.length >= limit) break
    for (const fixture of fixturesByEvent.get(eventId) ?? []) {
      if (out.length >= limit) break
      if (fixture.team_h === teamId) {
        const away = teamsById.get(fixture.team_a)?.short_name
        if (away) {
          out.push({
            label: `${away} (H)`,
            difficulty: clamp(numeric(fixture.team_h_difficulty, 3), 1, 5) as CompareFixture["difficulty"],
          })
        }
      } else if (fixture.team_a === teamId) {
        const home = teamsById.get(fixture.team_h)?.short_name
        if (home) {
          out.push({
            label: `${home} (A)`,
            difficulty: clamp(numeric(fixture.team_a_difficulty, 3), 1, 5) as CompareFixture["difficulty"],
          })
        }
      }
    }
  }

  return out.slice(0, limit)
}

export async function getComparePlayers(playerIds: number[]): Promise<ComparePlayersResponse | null> {
  const uniqueIds = [...new Set(playerIds.filter((id) => Number.isInteger(id) && id > 0))].slice(0, 3)
  if (!uniqueIds.length) return { players: [], gameweekLabel: "Gameweek" }

  const bootstrap = await fplFetch<any>("bootstrap-static/", 600)
  if (!bootstrap) return null

  const events: any[] = bootstrap.events ?? []
  const currentEvent = events.find((event) => event.is_current)
  const nextEvent = events.find((event) => event.is_next) ?? currentEvent ?? events[0]
  const anchorEventId: number = nextEvent?.id ?? 1
  const eventIds = events
    .map((event) => event.id as number)
    .filter((id) => id >= anchorEventId && id <= anchorEventId + 2)
    .slice(0, 3)

  const teamsById = new Map<number, any>()
  for (const team of bootstrap.teams ?? []) teamsById.set(team.id, team)

  const elementsById = new Map<number, any>()
  for (const el of bootstrap.elements ?? []) elementsById.set(el.id, el)

  const fixturesByEvent = new Map<number, any[]>()
  await Promise.all(
    eventIds.map(async (eventId) => {
      const fixtures = await fplFetch<any[]>(`fixtures/?event=${eventId}`, 600)
      fixturesByEvent.set(eventId, fixtures ?? [])
    }),
  )

  const summaries = await Promise.all(
    uniqueIds.map((id) => fplFetch<any>(`element-summary/${id}/`, 120)),
  )

  const players: ComparePlayerDetail[] = []

  for (let index = 0; index < uniqueIds.length; index++) {
    const id = uniqueIds[index]
    const el = elementsById.get(id)
    const summary = summaries[index]
    if (!el) continue

    const team = teamsById.get(el.team) ?? {}
    const historyRaw: any[] = summary?.history ?? []
    const playedHistory = historyRaw.filter((row) => numeric(row.minutes) > 0 || numeric(row.total_points) > 0)

    const history: CompareGameweekSnapshot[] = playedHistory.map((row) => ({
      event: numeric(row.round),
      points: numeric(row.total_points),
      minutes: numeric(row.minutes),
      expectedGoalInvolvement: numeric(row.expected_goals) + numeric(row.expected_assists),
    }))

    players.push({
      id,
      webName: el.web_name ?? "Unknown",
      fullName: `${el.first_name ?? ""} ${el.second_name ?? ""}`.trim(),
      position: ASSISTANT_POSITIONS[el.element_type] ?? "MID",
      teamShort: team.short_name ?? "—",
      teamName: team.name ?? "—",
      price: numeric(el.now_cost) / 10,
      photoUrl: el.code
        ? `https://resources.premierleague.com/premierleague/photos/players/110x140/p${el.code}.png`
        : "",
      totalPoints: numeric(el.total_points),
      form: numeric(el.form),
      pointsPerGame: numeric(el.points_per_game),
      goals: numeric(el.goals_scored),
      assists: numeric(el.assists),
      cleanSheets: numeric(el.clean_sheets),
      expectedGoals: numeric(el.expected_goals),
      expectedAssists: numeric(el.expected_assists),
      minutes: numeric(el.minutes),
      selectedBy: numeric(el.selected_by_percent),
      upcomingFixtures: buildUpcomingFixturesForTeam(el.team, eventIds, fixturesByEvent, teamsById, 3),
      history,
    })
  }

  return {
    players,
    gameweekLabel: nextEvent?.name ?? `Gameweek ${anchorEventId}`,
  }
}

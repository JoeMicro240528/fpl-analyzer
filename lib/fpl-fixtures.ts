import type {
  BonusPlayer,
  FixtureMatch,
  FixtureStatus,
  GameweekFixtures,
  MatchEvent,
  MatchEventKind,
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

function formatKickoff(iso: string | null): string {
  if (!iso) return "TBC"
  return new Date(iso).toLocaleString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
    timeZoneName: "short",
  })
}

function formatDeadline(deadline: string | null) {
  if (!deadline) return ""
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

function photoUrl(code: number | null | undefined): string {
  if (!code) return ""
  return `https://resources.premierleague.com/premierleague/photos/players/110x140/p${code}.png`
}

/**
 * Extract match events (goals, cards, own goals, penalties, bonus) from raw
 * FPL fixture stats + live data, mapping element IDs to player names.
 */
function extractEvents(
  fixture: any,
  elementsById: Map<number, any>,
  liveById: Map<number, any>,
  homeTeamId: number,
): MatchEvent[] {
  const events: MatchEvent[] = []

  // Fixture stats contain arrays like [{ identifier: "goals_scored", a: [...], h: [...] }]
  const statMap: Record<string, { h: any[]; a: any[] }> = {}
  for (const stat of fixture.stats ?? []) {
    statMap[stat.identifier] = { h: stat.h ?? [], a: stat.a ?? [] }
  }

  // Build a lookup: elementId -> side
  // We do this via the home/away player lists in each stat
  function side(elementId: number, identifier: string): "home" | "away" {
    const s = statMap[identifier]
    if (!s) return "home"
    if (s.h.some((x: any) => x.element === elementId)) return "home"
    return "away"
  }

  function playerName(id: number): string {
    return elementsById.get(id)?.web_name ?? `Player ${id}`
  }

  function playerPhoto(id: number): string {
    return photoUrl(elementsById.get(id)?.code)
  }

  // Extract goals — get minute from live data if available
  for (const s of ["goals_scored"] as const) {
    const sets = statMap[s] ?? { h: [], a: [] }
    for (const entry of [...sets.h, ...sets.a]) {
      const id: number = entry.element
      const count: number = entry.value ?? 1
      const playerSide: "home" | "away" = side(id, s)
      // Try to get minute from live element explain
      const explain = liveById.get(id)?.explain?.find((e: any) => e.fixture === fixture.id)
      const minuteRaw = explain?.stats?.find((st: any) => st.identifier === "goals_scored")
      // FPL doesn't expose per-goal minutes in fixture stats; use 0 as placeholder
      const minute = 0
      for (let i = 0; i < count; i++) {
        events.push({
          kind: "goal",
          elementId: id,
          playerName: playerName(id),
          photoUrl: playerPhoto(id),
          minute,
          side: playerSide,
        })
      }
    }
  }

  for (const s of ["own_goals"] as const) {
    const sets = statMap[s] ?? { h: [], a: [] }
    for (const entry of [...sets.h, ...sets.a]) {
      const id: number = entry.element
      const count: number = entry.value ?? 1
      const playerSide: "home" | "away" = side(id, s)
      for (let i = 0; i < count; i++) {
        events.push({ kind: "own_goal", elementId: id, playerName: playerName(id), photoUrl: playerPhoto(id), minute: 0, side: playerSide })
      }
    }
  }

  for (const [stat, kind] of [
    ["yellow_cards", "yellow_card"],
    ["red_cards", "red_card"],
    ["penalties_missed", "penalty_missed"],
    ["penalties_saved", "penalty_saved"],
  ] as [string, MatchEventKind][]) {
    const sets = statMap[stat] ?? { h: [], a: [] }
    for (const entry of [...sets.h, ...sets.a]) {
      const id: number = entry.element
      const count: number = entry.value ?? 1
      const playerSide: "home" | "away" = side(id, stat)
      for (let i = 0; i < count; i++) {
        events.push({ kind, elementId: id, playerName: playerName(id), photoUrl: playerPhoto(id), minute: 0, side: playerSide })
      }
    }
  }

  // Assists
  const assistSets = statMap["assists"] ?? { h: [], a: [] }
  for (const entry of [...assistSets.h, ...assistSets.a]) {
    const id: number = entry.element
    const count: number = entry.value ?? 1
    const playerSide: "home" | "away" = side(id, "assists")
    for (let i = 0; i < count; i++) {
      events.push({ kind: "assist", elementId: id, playerName: playerName(id), photoUrl: playerPhoto(id), minute: 0, side: playerSide })
    }
  }

  return events
}

function extractBonus(
  fixture: any,
  elementsById: Map<number, any>,
  liveById: Map<number, any>,
  teamsById: Map<number, any>,
): BonusPlayer[] {
  const statMap: Record<string, { h: any[]; a: any[] }> = {}
  for (const stat of fixture.stats ?? []) {
    statMap[stat.identifier] = { h: stat.h ?? [], a: stat.a ?? [] }
  }

  const bonusEntries: { element: number; value: number }[] = [
    ...(statMap["bonus"]?.h ?? []),
    ...(statMap["bonus"]?.a ?? []),
  ]

  if (!bonusEntries.length) return []

  const bpsEntries: { element: number; value: number }[] = [
    ...(statMap["bps"]?.h ?? []),
    ...(statMap["bps"]?.a ?? []),
  ]
  const bpsMap = new Map<number, number>()
  for (const e of bpsEntries) bpsMap.set(e.element, e.value)

  const sorted = [...bonusEntries].sort((a, b) => b.value - a.value).slice(0, 3)

  return sorted.map((entry, index) => {
    const el = elementsById.get(entry.element)
    const team = el ? teamsById.get(el.team) : null

    // Build key stat string
    const statParts: string[] = []
    const goals = (statMap["goals_scored"]?.h ?? []).find((x: any) => x.element === entry.element)?.value
      ?? (statMap["goals_scored"]?.a ?? []).find((x: any) => x.element === entry.element)?.value ?? 0
    const assists = (statMap["assists"]?.h ?? []).find((x: any) => x.element === entry.element)?.value
      ?? (statMap["assists"]?.a ?? []).find((x: any) => x.element === entry.element)?.value ?? 0
    const saves = (statMap["saves"]?.h ?? []).find((x: any) => x.element === entry.element)?.value
      ?? (statMap["saves"]?.a ?? []).find((x: any) => x.element === entry.element)?.value ?? 0
    const cs = (statMap["clean_sheets"]?.h ?? []).find((x: any) => x.element === entry.element)?.value
      ?? (statMap["clean_sheets"]?.a ?? []).find((x: any) => x.element === entry.element)?.value ?? 0

    if (goals) statParts.push(`${goals} goal${goals > 1 ? "s" : ""}`)
    if (assists) statParts.push(`${assists} assist${assists > 1 ? "s" : ""}`)
    if (saves) statParts.push(`${saves} save${saves > 1 ? "s" : ""}`)
    if (cs) statParts.push("clean sheet")

    return {
      rank: (index + 1) as 1 | 2 | 3,
      elementId: entry.element,
      playerName: el?.web_name ?? `Player ${entry.element}`,
      photoUrl: photoUrl(el?.code),
      teamShort: team?.short_name ?? "—",
      bonusPoints: entry.value,
      bps: bpsMap.get(entry.element) ?? 0,
      keyStat: statParts.join(", ") || "BPS leader",
    }
  })
}

function fixtureStatus(fixture: any): FixtureStatus {
  if (fixture.finished || fixture.finished_provisional) return "finished"
  if (fixture.started) return "live"
  return "not_started"
}

export async function getGameweekFixtures(gwId: number): Promise<GameweekFixtures | null> {
  const bootstrap = await fplFetch<any>("bootstrap-static/", 600)
  if (!bootstrap) return null

  const events: any[] = bootstrap.events ?? []
  const currentEvent = events.find((e) => e.is_current)
  const currentGw: number = currentEvent?.id ?? events.find((e) => e.is_next)?.id ?? 1
  const availableGws: number[] = events.map((e) => e.id as number)

  const targetEvent = events.find((e) => e.id === gwId) ?? currentEvent ?? events[0]
  if (!targetEvent) return null

  const elementsById = new Map<number, any>()
  for (const el of bootstrap.elements ?? []) elementsById.set(el.id, el)

  const teamsById = new Map<number, any>()
  for (const t of bootstrap.teams ?? []) teamsById.set(t.id, t)

  const isLiveOrDone = targetEvent.is_current || targetEvent.finished
  const [rawFixtures, liveData] = await Promise.all([
    fplFetch<any[]>(`fixtures/?event=${gwId}`, isLiveOrDone ? 60 : 600),
    isLiveOrDone ? fplFetch<any>(`event/${gwId}/live/`, 60) : Promise.resolve(null),
  ])

  if (!rawFixtures) return null

  const liveById = new Map<number, any>()
  for (const el of liveData?.elements ?? []) liveById.set(el.id, el)

  const matches: FixtureMatch[] = rawFixtures.map((fixture) => {
    const homeTeam = teamsById.get(fixture.team_h) ?? {}
    const awayTeam = teamsById.get(fixture.team_a) ?? {}
    const status = fixtureStatus(fixture)
    const events = status !== "not_started"
      ? extractEvents(fixture, elementsById, liveById, fixture.team_h)
      : []
    const bonus = status !== "not_started"
      ? extractBonus(fixture, elementsById, liveById, teamsById)
      : []

    return {
      id: fixture.id,
      gameweek: gwId,
      kickoffTime: fixture.kickoff_time ?? null,
      kickoffLabel: formatKickoff(fixture.kickoff_time ?? null),
      status,
      minutesElapsed: fixture.minutes ?? null,
      homeTeamId: fixture.team_h,
      homeTeamName: homeTeam.name ?? "Home",
      homeTeamShort: homeTeam.short_name ?? "HOM",
      homeScore: fixture.team_h_score ?? null,
      awayTeamId: fixture.team_a,
      awayTeamName: awayTeam.name ?? "Away",
      awayTeamShort: awayTeam.short_name ?? "AWY",
      awayScore: fixture.team_a_score ?? null,
      events,
      bonus,
    }
  })

  const finishedMatches = matches.filter((m) => m.status === "finished")
  const totalGoals = finishedMatches.reduce(
    (sum, m) => sum + (m.homeScore ?? 0) + (m.awayScore ?? 0),
    0,
  )
  const mostGoalsInMatch = finishedMatches.reduce(
    (max, m) => Math.max(max, (m.homeScore ?? 0) + (m.awayScore ?? 0)),
    0,
  )

  const nextEvent = events.find((e) => e.id === gwId + 1)
  const prevEvent = events.find((e) => e.id === gwId - 1)
  const deadlineEvent = targetEvent.is_current ? nextEvent : targetEvent

  return {
    gameweek: gwId,
    label: targetEvent.name ?? `Gameweek ${gwId}`,
    deadline: deadlineEvent?.deadline_time ?? null,
    deadlineLabel: formatDeadline(deadlineEvent?.deadline_time ?? null),
    currentGw,
    availableGws,
    matches,
    totalGoals,
    mostGoalsInMatch,
    averageScore: targetEvent.average_entry_score ?? null,
    highestScore: targetEvent.highest_score ?? null,
  }
}

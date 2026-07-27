import type {
  FdrAnalysisData,
  TeamFdrCell,
  TeamFdrFixture,
  TeamFdrRow,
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

function clampDiff(val: number): 1 | 2 | 3 | 4 | 5 {
  const rounded = Math.round(val)
  return Math.max(1, Math.min(5, rounded)) as 1 | 2 | 3 | 4 | 5
}

export async function getFdrAnalysis(
  requestedStartGw?: number,
  horizon: number = 5,
): Promise<FdrAnalysisData | null> {
  const [bootstrap, allFixtures] = await Promise.all([
    fplFetch<any>("bootstrap-static/", 600),
    fplFetch<any[]>("fixtures/", 600),
  ])

  if (!bootstrap || !allFixtures) return null

  const events: any[] = bootstrap.events ?? []
  const currentEvent = events.find((e) => e.is_current)
  const nextEvent = events.find((e) => e.is_next) ?? currentEvent ?? events[0]
  const currentGw: number = nextEvent?.id ?? 1

  const startGw = requestedStartGw ?? currentGw
  const endGw = Math.min(38, startGw + horizon - 1)
  const availableEvents: number[] = []
  for (let ev = startGw; ev <= endGw; ev++) {
    availableEvents.push(ev)
  }

  const teamsById = new Map<number, any>()
  for (const t of bootstrap.teams ?? []) teamsById.set(t.id, t)

  // Calculate average attack & defence strengths for normalization
  const teamsList = Array.from(teamsById.values())
  const avgDefHome = teamsList.reduce((acc, t) => acc + (t.strength_defence_home ?? 1100), 0) / (teamsList.length || 1)
  const avgDefAway = teamsList.reduce((acc, t) => acc + (t.strength_defence_away ?? 1100), 0) / (teamsList.length || 1)
  const avgAttHome = teamsList.reduce((acc, t) => acc + (t.strength_attack_home ?? 1100), 0) / (teamsList.length || 1)
  const avgAttAway = teamsList.reduce((acc, t) => acc + (t.strength_attack_away ?? 1100), 0) / (teamsList.length || 1)

  // Group fixtures by event and team
  // teamId -> event -> TeamFdrFixture[]
  const teamFixturesMap = new Map<number, Map<number, TeamFdrFixture[]>>()

  // Initialize for all 20 teams
  for (const team of teamsList) {
    const evMap = new Map<number, TeamFdrFixture[]>()
    for (const ev of availableEvents) {
      evMap.set(ev, [])
    }
    teamFixturesMap.set(team.id, evMap)
  }

  for (const f of allFixtures) {
    if (!f.event || f.event < startGw || f.event > endGw) continue

    const homeTeam = teamsById.get(f.team_h)
    const awayTeam = teamsById.get(f.team_a)
    if (!homeTeam || !awayTeam) continue

    // Overall FDR from FPL API
    const homeOverallDiff = clampDiff(f.team_h_difficulty ?? 3)
    const awayOverallDiff = clampDiff(f.team_a_difficulty ?? 3)

    // Calculate Attack FDR (Home team attacking away team defence, and vice versa)
    const homeAttDiff = clampDiff(3 + ((awayTeam.strength_defence_away ?? avgDefAway) - avgDefAway) / 100)
    const awayAttDiff = clampDiff(3 + ((homeTeam.strength_defence_home ?? avgDefHome) - avgDefHome) / 100)

    // Calculate Defence FDR (Home team defending against away team attack, and vice versa)
    const homeDefDiff = clampDiff(3 + ((awayTeam.strength_attack_away ?? avgAttAway) - avgAttAway) / 100)
    const awayDefDiff = clampDiff(3 + ((homeTeam.strength_attack_home ?? avgAttHome) - avgAttHome) / 100)

    // Push Home fixture
    const homeList = teamFixturesMap.get(f.team_h)?.get(f.event)
    if (homeList) {
      homeList.push({
        fixtureId: f.id,
        event: f.event,
        opponentId: f.team_a,
        opponentName: awayTeam.name,
        opponentShort: awayTeam.short_name,
        isHome: true,
        kickoffTime: f.kickoff_time ?? null,
        overallDifficulty: homeOverallDiff,
        attackDifficulty: homeAttDiff,
        defenceDifficulty: homeDefDiff,
      })
    }

    // Push Away fixture
    const awayList = teamFixturesMap.get(f.team_a)?.get(f.event)
    if (awayList) {
      awayList.push({
        fixtureId: f.id,
        event: f.event,
        opponentId: f.team_h,
        opponentName: homeTeam.name,
        opponentShort: homeTeam.short_name,
        isHome: false,
        kickoffTime: f.kickoff_time ?? null,
        overallDifficulty: awayOverallDiff,
        attackDifficulty: awayAttDiff,
        defenceDifficulty: awayDefDiff,
      })
    }
  }

  // Construct TeamFdrRow objects
  const upcomingBlanks: { teamName: string; teamShort: string; event: number }[] = []
  const upcomingDoubles: { teamName: string; teamShort: string; event: number }[] = []

  const teamRows: TeamFdrRow[] = teamsList.map((team) => {
    const evMap = teamFixturesMap.get(team.id)!
    const cells: Record<number, TeamFdrCell> = {}

    let totalDiff = 0
    let totalAttDiff = 0
    let totalDefDiff = 0
    let totalCellCount = 0
    let blankCount = 0
    let doubleCount = 0

    for (const ev of availableEvents) {
      const fixtures = evMap.get(ev) ?? []
      const isBlank = fixtures.length === 0
      const isDouble = fixtures.length >= 2

      if (isBlank) {
        blankCount++
        upcomingBlanks.push({ teamName: team.name, teamShort: team.short_name, event: ev })
      }
      if (isDouble) {
        doubleCount++
        upcomingDoubles.push({ teamName: team.name, teamShort: team.short_name, event: ev })
      }

      let cellAvgDiff = 3
      if (fixtures.length > 0) {
        const sumDiff = fixtures.reduce((acc, fx) => acc + fx.overallDifficulty, 0)
        cellAvgDiff = Number((sumDiff / fixtures.length).toFixed(1))
        const sumAttDiff = fixtures.reduce((acc, fx) => acc + fx.attackDifficulty, 0)
        const sumDefDiff = fixtures.reduce((acc, fx) => acc + fx.defenceDifficulty, 0)

        totalDiff += sumDiff
        totalAttDiff += sumAttDiff
        totalDefDiff += sumDefDiff
        totalCellCount += fixtures.length
      }

      cells[ev] = {
        event: ev,
        fixtures,
        avgDifficulty: cellAvgDiff,
        isBlank,
        isDouble,
      }
    }

    const avgDifficulty = totalCellCount > 0 ? Number((totalDiff / totalCellCount).toFixed(2)) : 3
    const attackAvgDifficulty = totalCellCount > 0 ? Number((totalAttDiff / totalCellCount).toFixed(2)) : 3
    const defenceAvgDifficulty = totalCellCount > 0 ? Number((totalDefDiff / totalCellCount).toFixed(2)) : 3

    return {
      teamId: team.id,
      teamName: team.name,
      teamShort: team.short_name,
      cells,
      avgDifficulty,
      attackAvgDifficulty,
      defenceAvgDifficulty,
      blankCount,
      doubleCount,
    }
  })

  // Sort team rows by default (easiest overall average difficulty first)
  teamRows.sort((a, b) => a.avgDifficulty - b.avgDifficulty)

  const bestRunTeam = teamRows.length
    ? { teamId: teamRows[0].teamId, teamName: teamRows[0].teamName, teamShort: teamRows[0].teamShort, avgDiff: teamRows[0].avgDifficulty }
    : null

  const toughestRunTeam = teamRows.length
    ? {
        teamId: teamRows[teamRows.length - 1].teamId,
        teamName: teamRows[teamRows.length - 1].teamName,
        teamShort: teamRows[teamRows.length - 1].teamShort,
        avgDiff: teamRows[teamRows.length - 1].avgDifficulty,
      }
    : null

  return {
    currentGw,
    startGw,
    endGw,
    availableEvents,
    teams: teamRows,
    bestRunTeam,
    toughestRunTeam,
    upcomingBlanks,
    upcomingDoubles,
  }
}

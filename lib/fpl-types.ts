export type PlayerStatus = "a" | "d" | "i" | "s" | "u" | "n"

export type SquadPlayer = {
  id: number
  webName: string
  fullName: string
  position: "GKP" | "DEF" | "MID" | "FWD"
  teamShort: string
  teamName: string
  price: number
  points: number
  multiplier: number
  isCaptain: boolean
  isViceCaptain: boolean
  isBench: boolean
  benchOrder: number
  status: PlayerStatus
  news: string
  chanceOfPlaying: number | null
  form: string
  pointsPerGame: string
  selectedBy: string
  totalPoints: number
  photoUrl: string
  nextFixture: string | null
  priceChange: number
}

export type Chip = {
  name: string
  label: string
  used: boolean
  usedInEvent: number | null
}

export type SquadAlert = {
  id: string
  severity: "high" | "medium" | "low"
  title: string
  detail: string
  kind: "injury" | "price" | "fixture" | "info"
}

export type MiniLeague = {
  id: number
  name: string
  rank: number | null
  lastRank: number | null
  total: number | null
}

export type TeamSummary = {
  entryId: number
  teamName: string
  managerName: string
  region: string | null
  totalPoints: number
  overallRank: number | null
  lastOverallRank: number | null
  rankDelta: number | null
  gameweek: number
  gameweekLabel: string
  gameweekPoints: number
  averagePoints: number | null
  highestPoints: number | null
  teamValue: number
  bank: number
  freeTransfers: number
  transfersMade: number
  pointsHit: number
  deadline: string | null
  deadlineLabel: string
  isLive: boolean
  seasonStarted: boolean
  isProjectedSquad: boolean
  formation: string
  starters: SquadPlayer[]
  bench: SquadPlayer[]
  chips: Chip[]
  leagues: MiniLeague[]
  alerts: SquadAlert[]
  pastSeasons: { season: string; points: number; rank: number | null }[]
  pointsHistory: { event: number; points: number; rank: number | null }[]
}

export type LookupError = {
  error: string
}

export type AssistantPosition = "GK" | "DEF" | "MID" | "FWD"

export type PlayerRecommendation = {
  id: number
  webName: string
  fullName: string
  position: AssistantPosition
  teamShort: string
  teamName: string
  price: number
  form: number
  totalPoints: number
  selectedBy: number
  pointsPerGame: number
  photoUrl: string
  status: PlayerStatus
  news: string
  nextFixture: string
  fixtureDifficulty: 1 | 2 | 3 | 4 | 5
  recommendationScore: number
  recommendationTier: "Excellent" | "Good" | "Average"
  valueScore: number
}

export type CaptainPick = PlayerRecommendation & {
  confidence: number
  reasonTags: { label: string; icon: "form" | "fixture" | "safety" | "ceiling" }[]
}

export type CaptainWindow = {
  gameweek: number
  label: string
  recommended: CaptainPick | null
  alternatives: CaptainPick[]
}

export type PlayerAssistantData = {
  current: CaptainWindow
  next: CaptainWindow
  players: PlayerRecommendation[]
  teams: { id: number; name: string; shortName: string }[]
}

export type CompareFixture = {
  label: string
  difficulty: 1 | 2 | 3 | 4 | 5
}

export type CompareGameweekSnapshot = {
  event: number
  points: number
  minutes: number
  expectedGoalInvolvement: number
}

export type ComparePlayerDetail = {
  id: number
  webName: string
  fullName: string
  position: AssistantPosition
  teamShort: string
  teamName: string
  price: number
  photoUrl: string
  totalPoints: number
  form: number
  pointsPerGame: number
  goals: number
  assists: number
  cleanSheets: number
  expectedGoals: number
  expectedAssists: number
  minutes: number
  selectedBy: number
  upcomingFixtures: CompareFixture[]
  history: CompareGameweekSnapshot[]
}

export type ComparePlayersResponse = {
  players: ComparePlayerDetail[]
  gameweekLabel: string
}

export type MatchEventKind =
  | "goal"
  | "assist"
  | "own_goal"
  | "yellow_card"
  | "red_card"
  | "penalty_missed"
  | "penalty_saved"
  | "save"

export type MatchEvent = {
  kind: MatchEventKind
  /** FPL player element id */
  elementId: number
  playerName: string
  photoUrl: string
  /** For goals: id of assisting player (if known) */
  assistantId?: number
  assistantName?: string
  minute: number
  /** "home" | "away" — which side the player plays for in this match */
  side: "home" | "away"
}

export type BonusPlayer = {
  rank: 1 | 2 | 3
  elementId: number
  playerName: string
  photoUrl: string
  teamShort: string
  bonusPoints: number
  bps: number
  keyStat: string
}

export type FixtureStatus = "not_started" | "live" | "finished"

export type FixtureMatch = {
  id: number
  gameweek: number
  kickoffTime: string | null
  kickoffLabel: string
  status: FixtureStatus
  /** minutes elapsed (for live) */
  minutesElapsed: number | null
  homeTeamId: number
  homeTeamName: string
  homeTeamShort: string
  homeScore: number | null
  awayTeamId: number
  awayTeamName: string
  awayTeamShort: string
  awayScore: number | null
  events: MatchEvent[]
  bonus: BonusPlayer[]
}

export type GameweekFixtures = {
  gameweek: number
  label: string
  deadline: string | null
  deadlineLabel: string
  currentGw: number
  availableGws: number[]
  matches: FixtureMatch[]
  /** derived stats */
  totalGoals: number
  mostGoalsInMatch: number
  averageScore: number | null
  highestScore: number | null
}
export type TeamFdrFixture = {
  fixtureId: number
  event: number
  opponentId: number
  opponentName: string
  opponentShort: string
  isHome: boolean
  kickoffTime: string | null
  overallDifficulty: 1 | 2 | 3 | 4 | 5
  attackDifficulty: 1 | 2 | 3 | 4 | 5
  defenceDifficulty: 1 | 2 | 3 | 4 | 5
}

export type TeamFdrCell = {
  event: number
  fixtures: TeamFdrFixture[]
  avgDifficulty: number
  isBlank: boolean
  isDouble: boolean
}

export type TeamFdrRow = {
  teamId: number
  teamName: string
  teamShort: string
  cells: Record<number, TeamFdrCell>
  avgDifficulty: number
  attackAvgDifficulty: number
  defenceAvgDifficulty: number
  blankCount: number
  doubleCount: number
}

export type FdrAnalysisData = {
  currentGw: number
  startGw: number
  endGw: number
  availableEvents: number[]
  teams: TeamFdrRow[]
  bestRunTeam: { teamId: number; teamName: string; teamShort: string; avgDiff: number } | null
  toughestRunTeam: { teamId: number; teamName: string; teamShort: string; avgDiff: number } | null
  upcomingBlanks: { teamName: string; teamShort: string; event: number }[]
  upcomingDoubles: { teamName: string; teamShort: string; event: number }[]
}
export type TransferHistoryItem = {
  event: number
  time: string
  elementInId: number
  elementInName: string
  elementInPhoto: string
  elementInCost: number
  elementOutId: number
  elementOutName: string
  elementOutPhoto: string
  elementOutCost: number
}

export type TransferHistoryData = {
  history: TransferHistoryItem[]
  totalTransfers: number
  totalPointsCost: number
}

export type SimulatedSwap = {
  playerOut: SquadPlayer
  playerIn: PlayerRecommendation
  expectedPtsDelta: number
}
export type LeagueStandingMember = {
  entry: number
  entryName: string
  playerName: string
  rank: number
  lastRank: number
  rankDelta: number | null
  eventTotal: number
  total: number
  isCurrentUser: boolean
}

export type LeagueStandingsData = {
  leagueId: number
  leagueName: string
  adminEntry: number | null
  members: LeagueStandingMember[]
  hasNext: boolean
  page: number
  userMember: LeagueStandingMember | null
}

export type RivalComparisonData = {
  rivalEntry: number
  rivalEntryName: string
  rivalPlayerName: string
  rivalGameweekPoints: number
  rivalTotalPoints: number
  rivalTeamValue: number
  rivalCaptain: SquadPlayer | null
  rivalStarters: SquadPlayer[]
  rivalBench: SquadPlayer[]
  sharedPlayerIds: number[]
  uniqueUserPlayerIds: number[]
  uniqueRivalPlayerIds: number[]
}

export type LeagueInsight = {
  id: string
  kind: "ownership" | "differential" | "form" | "captain"
  title: string
  detail: string
  icon: "users" | "sparkles" | "trophy" | "target"
}

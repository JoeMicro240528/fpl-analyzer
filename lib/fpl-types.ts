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

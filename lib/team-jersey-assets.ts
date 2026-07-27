/** Premier League club primary kit colors (FPL 3-letter codes). */
export const TEAM_JERSEY_COLORS: Record<string, string> = {
  ARS: "#EF0107",
  AVL: "#670E36",
  BOU: "#DA291C",
  BRE: "#E30613",
  BHA: "#0057B8",
  BUR: "#6C1D45",
  CHE: "#034694",
  CRY: "#1B458F",
  EVE: "#003399",
  FUL: "#000000",
  IPS: "#003399",
  LEI: "#003090",
  LEE: "#FFCD00",
  LIV: "#C8102E",
  LUT: "#FF6600",
  MCI: "#6CABDD",
  MUN: "#DA291C",
  NEW: "#241F20",
  NFO: "#DD0000",
  SHU: "#EE2737",
  SOU: "#D71920",
  SUN: "#EB172B",
  TOT: "#132257",
  WHU: "#7A263A",
  WOL: "#FDB913",
}

export const TEAM_JERSEY_CODES = Object.keys(TEAM_JERSEY_COLORS)

const INVALID_TEAM = new Set(["", "—", "TBC", "UNK", "N/A"])

export function normalizeTeamShortName(teamShortName: string): string | null {
  const code = teamShortName.trim().toUpperCase()
  if (INVALID_TEAM.has(code) || code.length !== 3) return null
  return code
}

export function hasTeamJersey(teamShortName: string): boolean {
  const code = normalizeTeamShortName(teamShortName)
  return Boolean(code && code in TEAM_JERSEY_COLORS)
}

export function getTeamJerseyPath(teamShortName: string): string | null {
  const code = normalizeTeamShortName(teamShortName)
  if (!code || !(code in TEAM_JERSEY_COLORS)) return null
  return `/jerseys/${code}.svg`
}

export const GENERIC_JERSEY_PATH = "/jerseys/generic.svg"

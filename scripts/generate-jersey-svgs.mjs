import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const TEAM_JERSEY_COLORS = {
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

const root = path.dirname(fileURLToPath(import.meta.url))
const dir = path.join(root, "..", "public", "jerseys")

function jerseySvg(fill, accent) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 80" role="img" aria-hidden="true"><path fill="${fill}" d="M32 5c-3 0-6 2-7 4l-7 5-9 7 4 6 5-3v43H46V24l5 3 4-6-9-7-7-5c-1-2-4-4-7-4z"/><path fill="${accent}" opacity="0.35" d="M32 5v18M24 23h16"/><path fill="${accent}" opacity="0.2" d="M32 41v26"/></svg>`
}

fs.mkdirSync(dir, { recursive: true })

for (const [code, color] of Object.entries(TEAM_JERSEY_COLORS)) {
  const accent = "#ffffff"
  fs.writeFileSync(path.join(dir, `${code}.svg`), jerseySvg(color, accent))
}

fs.writeFileSync(path.join(dir, "generic.svg"), jerseySvg("#94a3b8", "#64748b"))
console.log(`Generated ${Object.keys(TEAM_JERSEY_COLORS).length + 1} jersey SVGs`)

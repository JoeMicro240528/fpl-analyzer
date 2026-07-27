"use client"

import * as React from "react"
import { X, Search, ChevronDown } from "lucide-react"
import type { PlayerRecommendation } from "@/lib/fpl-types"
import { PlayerImage } from "@/components/player-image"
import { useLanguage } from "@/components/language-provider"
import { cn } from "@/lib/utils"

/* ─── Difficulty colour for fixture dots ────────────────────────── */
export const DIFF_COLOR: Record<number, string> = {
  1: "bg-emerald-400",
  2: "bg-green-500",
  3: "bg-yellow-400",
  4: "bg-orange-500",
  5: "bg-red-500",
}

/* ─── Player slot colours (3 max) ──────────────────────────────── */
export const SLOT_COLORS = [
  {
    border: "border-violet-500/40",
    bg: "bg-violet-500/10",
    text: "text-violet-300",
    line: "#a78bfa",
    dot: "bg-violet-400",
    badge: "bg-violet-500/20 text-violet-300",
  },
  {
    border: "border-cyan-500/40",
    bg: "bg-cyan-500/10",
    text: "text-cyan-300",
    line: "#22d3ee",
    dot: "bg-cyan-400",
    badge: "bg-cyan-500/20 text-cyan-300",
  },
  {
    border: "border-amber-500/40",
    bg: "bg-amber-500/10",
    text: "text-amber-300",
    line: "#fbbf24",
    dot: "bg-amber-400",
    badge: "bg-amber-500/20 text-amber-300",
  },
]

/* ─── Search Modal ──────────────────────────────────────────────── */
interface SearchModalProps {
  players: PlayerRecommendation[]
  selectedIds: (number | null)[]
  onSelect: (player: PlayerRecommendation) => void
  onClose: () => void
}

function SearchModal({ players, selectedIds, onSelect, onClose }: SearchModalProps) {
  const { t } = useLanguage()
  const [query, setQuery] = React.useState("")
  const [posFilter, setPosFilter] = React.useState<string>("all")
  const [teamFilter, setTeamFilter] = React.useState<string>("all")
  const inputRef = React.useRef<HTMLInputElement>(null)

  React.useEffect(() => {
    inputRef.current?.focus()
  }, [])

  // Collect unique teams
  const teams = React.useMemo(
    () =>
      Array.from(new Map(players.map((p) => [p.teamShort, p.teamName])).entries()).sort((a, b) =>
        a[1].localeCompare(b[1]),
      ),
    [players],
  )

  const filtered = React.useMemo(() => {
    const q = query.toLowerCase()
    return players
      .filter(
        (p) =>
          !selectedIds.includes(p.id) &&
          (posFilter === "all" || p.position === posFilter) &&
          (teamFilter === "all" || p.teamShort === teamFilter) &&
          (q === "" || p.webName.toLowerCase().includes(q) || p.fullName.toLowerCase().includes(q)),
      )
      .slice(0, 40)
  }, [players, selectedIds, query, posFilter, teamFilter])

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#0f1623] shadow-2xl overflow-hidden animate-rise">
        {/* Header */}
        <div className="flex items-center gap-3 border-b border-white/8 px-4 py-3">
          <Search className="size-4 shrink-0 text-slate-400" aria-hidden="true" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("compare.searchPlaceholder")}
            className="flex-1 bg-transparent text-sm font-medium text-white outline-none placeholder:text-slate-500"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:text-white hover:bg-white/8 transition-colors"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Filters */}
        <div className="flex gap-2 border-b border-white/8 px-4 py-2.5">
          {(["all", "GK", "DEF", "MID", "FWD"] as const).map((pos) => (
            <button
              key={pos}
              type="button"
              onClick={() => setPosFilter(pos)}
              className={cn(
                "rounded-lg px-2.5 py-1 text-[10px] font-black uppercase tracking-wide transition-colors",
                posFilter === pos
                  ? "bg-[#37003c] text-white"
                  : "text-slate-400 hover:text-white hover:bg-white/8",
              )}
            >
              {pos === "all" ? "All" : pos}
            </button>
          ))}
          <div className="relative ms-auto flex items-center">
            <select
              value={teamFilter}
              onChange={(e) => setTeamFilter(e.target.value)}
              className="appearance-none bg-[#1a2235] text-[10px] font-bold text-slate-400 rounded-lg px-2.5 py-1 pe-5 outline-none cursor-pointer"
            >
              <option value="all">{t("compare.filterTeam")}: All</option>
              {teams.map(([short, name]) => (
                <option key={short} value={short} className="bg-[#0f1623]">
                  {short} — {name}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute end-1.5 size-3 text-slate-500" />
          </div>
        </div>

        {/* Results */}
        <ul className="max-h-[340px] overflow-y-auto divide-y divide-white/5">
          {filtered.length === 0 ? (
            <li className="py-8 text-center text-sm text-slate-400">No players found.</li>
          ) : (
            filtered.map((player) => (
              <li key={player.id}>
                <button
                  type="button"
                  onClick={() => { onSelect(player); onClose() }}
                  className="flex w-full items-center gap-3 px-4 py-2.5 hover:bg-white/5 transition-colors text-start"
                >
                  <PlayerImage
                    photoUrl={player.photoUrl}
                    teamShortName={player.teamShort}
                    playerName={player.webName}
                    size="sm"
                    className="rounded-xl border border-white/10 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-white">{player.webName}</p>
                    <p className="text-[10px] text-slate-400">
                      {player.teamShort} · {player.position}
                    </p>
                  </div>
                  <span className="tabular shrink-0 text-xs font-black text-[#00ff87]">
                    £{player.price.toFixed(1)}m
                  </span>
                </button>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  )
}

/* ─── Filled Slot ───────────────────────────────────────────────── */
interface FilledSlotProps {
  player: PlayerRecommendation
  colorIndex: number
  onRemove: () => void
}

export function FilledSlot({ player, colorIndex, onRemove }: FilledSlotProps) {
  const { t } = useLanguage()
  const color = SLOT_COLORS[colorIndex]

  return (
    <div
      className={cn(
        "relative flex flex-col items-center gap-2 rounded-2xl border p-3 pt-4 transition-all",
        color.border,
        color.bg,
      )}
    >
      <button
        type="button"
        onClick={onRemove}
        aria-label={t("compare.removePlayer", { name: player.webName })}
        className="absolute top-2 end-2 rounded-full bg-white/10 p-1 text-slate-400 hover:bg-red-500/20 hover:text-red-300 transition-colors"
      >
        <X className="size-3" />
      </button>

      <PlayerImage
        photoUrl={player.photoUrl}
        teamShortName={player.teamShort}
        playerName={player.webName}
        size="md"
        className="rounded-2xl border border-white/10"
      />
      <div className="text-center min-w-0 w-full">
        <p className={cn("truncate text-sm font-black", color.text)}>{player.webName}</p>
        <p className="text-[10px] text-slate-400">{player.teamShort} · {player.position}</p>
        <p className="tabular text-xs font-bold text-white">£{player.price.toFixed(1)}m</p>
      </div>
    </div>
  )
}

/* ─── Empty Slot ────────────────────────────────────────────────── */
interface EmptySlotProps {
  colorIndex: number
  onClick: () => void
}

export function EmptySlot({ colorIndex, onClick }: EmptySlotProps) {
  const { t } = useLanguage()
  const color = SLOT_COLORS[colorIndex]

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex min-h-[140px] flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed p-4 text-center transition-all hover:border-solid",
        color.border,
        "hover:bg-white/4",
      )}
    >
      <span className={cn("text-2xl font-black", color.text)}>+</span>
      <span className="text-xs font-bold text-slate-400">{t("compare.addPlayer")}</span>
    </button>
  )
}

/* ─── Player Picker (3 slots + modal) ──────────────────────────── */
interface PlayerPickerProps {
  players: PlayerRecommendation[]
  selected: (PlayerRecommendation | null)[]
  onAdd: (slotIndex: number, player: PlayerRecommendation) => void
  onRemove: (slotIndex: number) => void
}

export function PlayerPicker({ players, selected, onAdd, onRemove }: PlayerPickerProps) {
  const [openSlot, setOpenSlot] = React.useState<number | null>(null)

  return (
    <>
      <div className="grid grid-cols-3 gap-3">
        {selected.map((player, idx) =>
          player ? (
            <FilledSlot
              key={`slot-${idx}`}
              player={player}
              colorIndex={idx}
              onRemove={() => onRemove(idx)}
            />
          ) : (
            <EmptySlot
              key={`empty-${idx}`}
              colorIndex={idx}
              onClick={() => setOpenSlot(idx)}
            />
          ),
        )}
      </div>

      {openSlot !== null && (
        <SearchModal
          players={players}
          selectedIds={selected.map((p) => p?.id ?? null)}
          onSelect={(p) => {
            onAdd(openSlot, p)
            setOpenSlot(null)
          }}
          onClose={() => setOpenSlot(null)}
        />
      )}
    </>
  )
}

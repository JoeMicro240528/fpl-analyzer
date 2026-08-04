"use client"

import * as React from "react"
import { Crown, TrendingDown, ChevronRight, Sparkles, Users } from "lucide-react"
import type { LeagueStandingMember, LeagueStandingsData, TeamSummary } from "@/lib/fpl-types"
import { cn } from "@/lib/utils"

// ─── Tease phrases for last-place card ────────────────────────────────────────
const TEASE_PHRASES = [
  "Rough week 😅",
  "Better luck next gameweek!",
  "Bench boost needed? 🤔",
  "The gaffer needs a rethink…",
  "The bench outscored your XI 😬",
  "Not your finest hour 🙃",
  "It happens to the best of us!",
  "The comeback starts next week 💪",
  "Maybe try a Wildcard? 👀",
  "Keep your head up, gaffer! 🏳️",
]

function getTeasePhrase(seed: number): string {
  return TEASE_PHRASES[Math.abs(seed) % TEASE_PHRASES.length]
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────
export function GameweekHighlightsSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2" aria-hidden="true">
      {[0, 1].map((i) => (
        <div
          key={i}
          className="animate-pulse rounded-2xl border border-white/8 bg-[#151c29] p-5 h-[148px]"
        >
          <div className="flex items-start gap-3 h-full">
            <div className="size-12 shrink-0 rounded-xl bg-white/8" />
            <div className="flex flex-col gap-2 flex-1 justify-center">
              <div className="h-2.5 w-16 rounded-full bg-white/10" />
              <div className="h-3 w-32 rounded-full bg-white/10" />
              <div className="h-7 w-14 rounded-full bg-white/8 mt-1" />
              <div className="h-2 w-24 rounded-full bg-white/8" />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

// ─── Individual Spotlight Card ─────────────────────────────────────────────────
interface SpotlightCardProps {
  kind: "leader" | "last"
  members: LeagueStandingMember[]   // 1 normally; >1 if tied
  gwPoints: number
  isUser: boolean                    // current user is in this group
  userTeamName: string
  onViewSquad: (member: LeagueStandingMember) => void
}

function SpotlightCard({
  kind,
  members,
  gwPoints,
  isUser,
  userTeamName,
  onViewSquad,
}: SpotlightCardProps) {
  const isLeader = kind === "leader"
  const isTied = members.length > 1

  // Deterministic tease phrase seeded by first member entry id
  const teasePhrase = getTeasePhrase(members[0].entry)

  // Primary member to click/view (first in list; user if they're in the tie group)
  const primary = members.find((m) => m.isCurrentUser) ?? members[0]
  const canOpenSquad = !primary.isCurrentUser

  // Initials avatar
  const initials = primary.entryName
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("")

  return (
    <div
      role={canOpenSquad ? "button" : undefined}
      tabIndex={canOpenSquad ? 0 : undefined}
      onClick={() => canOpenSquad && onViewSquad(primary)}
      onKeyDown={(e) => {
        if (canOpenSquad && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault()
          onViewSquad(primary)
        }
      }}
      className={cn(
        "group relative overflow-hidden rounded-2xl border p-5 flex flex-col gap-3 transition-all duration-300",
        "shadow-lg",
        canOpenSquad && "cursor-pointer hover:scale-[1.015] active:scale-[0.995]",
        isLeader
          ? "border-yellow-400/25 bg-gradient-to-br from-[#1a1708] via-[#15120a] to-[#0f1623]"
          : "border-orange-500/20 bg-gradient-to-br from-[#140d07] via-[#110c0a] to-[#0f1623]",
      )}
      aria-label={isLeader ? "Round Leader spotlight card" : "Last place spotlight card"}
    >
      {/* ── Decorative shimmer sweep (leader only) ── */}
      {isLeader && (
        <span
          className="pointer-events-none absolute inset-0 -translate-x-full animate-[shimmer_2.8s_ease-in-out_0.4s_forwards] bg-gradient-to-r from-transparent via-yellow-300/8 to-transparent"
          aria-hidden="true"
        />
      )}

      {/* ── Background glow orb ── */}
      <span
        className={cn(
          "pointer-events-none absolute -right-6 -top-6 size-28 rounded-full blur-2xl opacity-30",
          isLeader ? "bg-yellow-400/40" : "bg-orange-500/30",
        )}
        aria-hidden="true"
      />

      {/* ── Card header label ── */}
      <div className="flex items-center justify-between gap-2 relative z-10">
        <span
          className={cn(
            "flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.14em]",
            isLeader ? "text-yellow-400" : "text-orange-400",
          )}
        >
          {isLeader ? (
            <Crown className="size-3.5" aria-hidden="true" />
          ) : (
            <TrendingDown className="size-3.5" aria-hidden="true" />
          )}
          {isLeader ? "Round Leader" : "Wooden Spoon 🥄"}
        </span>

        {/* Tied badge */}
        {isTied && (
          <span className="flex items-center gap-1 rounded-full border border-white/15 bg-white/8 px-2 py-0.5 text-[9px] font-black text-slate-300 tracking-wide uppercase">
            <Users className="size-2.5" aria-hidden="true" />
            {members.length}-way tie
          </span>
        )}
      </div>

      {/* ── Main content row ── */}
      <div className="flex items-center gap-3.5 relative z-10">
        {/* Avatar */}
        <div className="relative shrink-0">
          <div
            className={cn(
              "size-12 rounded-xl flex items-center justify-center text-sm font-black shadow-md transition-transform duration-300",
              "group-hover:scale-105",
              isLeader
                ? "bg-gradient-to-br from-yellow-400/30 to-amber-600/30 text-yellow-200 border border-yellow-400/30"
                : "bg-gradient-to-br from-orange-500/20 to-red-700/20 text-orange-200 border border-orange-500/20",
            )}
          >
            {initials || "?"}
          </div>
          {/* Icon badge overlaying avatar */}
          <span
            className={cn(
              "absolute -top-1.5 -right-1.5 flex size-5 items-center justify-center rounded-full text-[11px] shadow-lg",
              isLeader
                ? "bg-gradient-to-br from-yellow-300 to-amber-500 text-[#1a1000]"
                : "bg-gradient-to-br from-orange-400 to-red-500 text-white",
            )}
            aria-hidden="true"
          >
            {isLeader ? "👑" : "🥄"}
          </span>
        </div>

        {/* Name + points */}
        <div className="flex min-w-0 flex-col gap-0.5">
          <p
            className={cn(
              "truncate text-sm font-black leading-tight",
              isLeader ? "text-yellow-100" : "text-orange-100",
            )}
          >
            {primary.entryName}
          </p>
          <p className="truncate text-[11px] font-semibold text-slate-400">
            {primary.playerName}
          </p>

          {/* GW Points — big number */}
          <div className="mt-1.5 flex items-end gap-1.5">
            <span
              className={cn(
                "text-3xl font-black leading-none tabular-nums",
                isLeader ? "text-[#00ff87]" : "text-slate-400",
              )}
            >
              {gwPoints}
            </span>
            <span className="mb-0.5 text-xs font-bold text-slate-500">pts</span>
          </div>
        </div>
      </div>

      {/* ── Bottom row: tease / CTA ── */}
      <div className="flex items-center justify-between gap-2 relative z-10">
        <p
          className={cn(
            "text-[11px] font-semibold leading-snug",
            isLeader ? "text-yellow-300/70" : "text-slate-400",
          )}
        >
          {isLeader ? (
            <span className="flex items-center gap-1">
              <Sparkles className="size-3 text-yellow-400/80" aria-hidden="true" />
              Top of the league this week!
            </span>
          ) : (
            teasePhrase
          )}
        </p>

        {canOpenSquad && (
          <button
            type="button"
            tabIndex={-1}
            className={cn(
              "flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[10px] font-black tracking-wide transition-all shrink-0",
              "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100",
              isLeader
                ? "border-yellow-400/30 bg-yellow-400/10 text-yellow-300 hover:bg-yellow-400/20"
                : "border-orange-500/30 bg-orange-500/10 text-orange-300 hover:bg-orange-500/20",
            )}
            onClick={(e) => {
              e.stopPropagation()
              onViewSquad(primary)
            }}
          >
            View XI <ChevronRight className="size-3" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* ── "That's you!" badge ── */}
      {isUser && (
        <span
          className={cn(
            "absolute bottom-3 right-3 z-20 rounded-full px-2 py-0.5 text-[9px] font-black uppercase tracking-wider shadow-md",
            isLeader
              ? "bg-yellow-400 text-[#1a1000]"
              : "bg-orange-500 text-white",
          )}
        >
          That&apos;s you!
        </span>
      )}

      {/* ── Tied overflow: other names ── */}
      {isTied && members.length > 1 && (
        <div className="flex flex-wrap gap-1 relative z-10 border-t border-white/8 pt-2.5">
          {members
            .filter((m) => m.entry !== primary.entry)
            .slice(0, 3)
            .map((m) => (
              <button
                key={m.entry}
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  if (!m.isCurrentUser) onViewSquad(m)
                }}
                className={cn(
                  "rounded-lg border px-2 py-0.5 text-[10px] font-bold truncate max-w-[100px] transition-colors",
                  isLeader
                    ? "border-yellow-400/20 bg-yellow-400/8 text-yellow-300 hover:bg-yellow-400/15"
                    : "border-orange-400/20 bg-orange-400/8 text-orange-300 hover:bg-orange-400/15",
                )}
              >
                {m.entryName}
              </button>
            ))}
          {members.length > 4 && (
            <span className="rounded-lg border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] font-bold text-slate-400">
              +{members.length - 4} more
            </span>
          )}
        </div>
      )}
    </div>
  )
}

// ─── Public component ──────────────────────────────────────────────────────────
interface GameweekHighlightsProps {
  standings: LeagueStandingsData
  team: TeamSummary
  onViewSquad: (member: LeagueStandingMember) => void
}

export function GameweekHighlights({ standings, team, onViewSquad }: GameweekHighlightsProps) {
  const members = standings.members

  // Need at least 2 members to show a meaningful best/worst comparison
  if (members.length < 2) return null

  // Compute max and min GW points
  const maxPts = Math.max(...members.map((m) => m.eventTotal))
  const minPts = Math.min(...members.map((m) => m.eventTotal))

  // Handle edge case: everyone scored the same
  if (maxPts === minPts) return null

  const leaders = members.filter((m) => m.eventTotal === maxPts)
  const lastPlacers = members.filter((m) => m.eventTotal === minPts)

  const userInLeaders = leaders.some((m) => m.isCurrentUser)
  const userInLast = lastPlacers.some((m) => m.isCurrentUser)

  return (
    <section aria-label="Gameweek Highlights" className="flex flex-col gap-3">
      {/* Section label */}
      <div className="flex items-center gap-2">
        <span className="text-[11px] font-black uppercase tracking-[0.16em] text-slate-400">
          ⚡ Gameweek Highlights
        </span>
        <span className="h-px flex-1 bg-white/8" aria-hidden="true" />
      </div>

      {/* Cards grid */}
      <div className="grid gap-4 sm:grid-cols-2">
        <SpotlightCard
          kind="leader"
          members={leaders}
          gwPoints={maxPts}
          isUser={userInLeaders}
          userTeamName={team.teamName}
          onViewSquad={onViewSquad}
        />
        <SpotlightCard
          kind="last"
          members={lastPlacers}
          gwPoints={minPts}
          isUser={userInLast}
          userTeamName={team.teamName}
          onViewSquad={onViewSquad}
        />
      </div>
    </section>
  )
}

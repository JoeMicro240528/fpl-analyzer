"use client"

import * as React from "react"
import { ChevronDown, Radio } from "lucide-react"
import type { FixtureMatch, MatchEvent } from "@/lib/fpl-types"
import { MatchDetail } from "@/components/fixtures/match-detail"
import { useLanguage } from "@/components/language-provider"
import { cn } from "@/lib/utils"

/* ─── Team Badge (short name initials + colour) ───────────────────── */
function TeamBadge({ shortName, size = "md" }: { shortName: string; size?: "sm" | "md" }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-xl font-black tracking-tight text-white bg-[#1e2a3a] border border-white/10",
        size === "sm" ? "size-8 text-[10px]" : "size-11 text-xs",
      )}
    >
      {shortName.slice(0, 3).toUpperCase()}
    </span>
  )
}

/* ─── Status Badge ───────────────────────────────────────────────── */
function StatusBadge({ match }: { match: FixtureMatch }) {
  const { t } = useLanguage()

  if (match.status === "live") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-red-500/15 border border-red-500/30 px-2.5 py-1 text-[10px] font-black text-red-400 uppercase tracking-wide">
        <span className="size-1.5 rounded-full bg-red-400 animate-pulse" aria-hidden="true" />
        {match.minutesElapsed ? `${match.minutesElapsed}'` : t("fixtures.live")}
      </span>
    )
  }

  if (match.status === "finished") {
    return (
      <span className="inline-flex items-center rounded-full bg-white/6 border border-white/10 px-2.5 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wide">
        {t("fixtures.fullTime")}
      </span>
    )
  }

  return (
    <span className="inline-flex items-center rounded-full bg-[#37003c]/20 border border-[#37003c]/30 px-2.5 py-1 text-[10px] font-bold text-purple-300 tracking-wide">
      {match.kickoffLabel}
    </span>
  )
}

/* ─── Quick Event Summary Row ─────────────────────────────────────── */
function QuickEventRow({ events }: { events: MatchEvent[] }) {
  const goals = events.filter((e) => e.kind === "goal")
  const ownGoals = events.filter((e) => e.kind === "own_goal")
  const yellows = events.filter((e) => e.kind === "yellow_card")
  const reds = events.filter((e) => e.kind === "red_card")

  const items: React.ReactNode[] = []

  if (goals.length) {
    items.push(
      <span key="goals" className="flex items-center gap-1 text-[10px] text-slate-300">
        <span>⚽</span>
        <span className="font-semibold">{goals.map((g) => g.playerName).join(", ")}</span>
      </span>,
    )
  }
  if (ownGoals.length) {
    items.push(
      <span key="og" className="flex items-center gap-1 text-[10px] text-slate-300">
        <span>🔴</span>
        <span className="font-semibold">{ownGoals.map((g) => g.playerName).join(", ")}</span>
      </span>,
    )
  }
  if (yellows.length) {
    items.push(
      <span key="yellows" className="flex items-center gap-1 text-[10px] text-slate-300">
        <span className="inline-block size-3 rounded-[2px] bg-yellow-400" />
        <span className="font-semibold">{yellows.length}×</span>
      </span>,
    )
  }
  if (reds.length) {
    items.push(
      <span key="reds" className="flex items-center gap-1 text-[10px] text-slate-300">
        <span className="inline-block size-3 rounded-[2px] bg-red-500" />
        <span className="font-semibold">{reds.length}×</span>
      </span>,
    )
  }

  if (!items.length) return null

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-white/8 pt-2 mt-2">
      {items}
    </div>
  )
}

/* ─── Main Match Card ─────────────────────────────────────────────── */
interface MatchCardProps {
  match: FixtureMatch
}

export function MatchCard({ match }: MatchCardProps) {
  const { t } = useLanguage()
  const [expanded, setExpanded] = React.useState(false)
  const hasDetail = match.events.length > 0 || match.bonus.length > 0
  const isLive = match.status === "live"
  const isFinished = match.status === "finished"

  return (
    <article
      className={cn(
        "rounded-2xl border bg-[#151c29] overflow-hidden transition-all",
        isLive
          ? "border-red-500/30 shadow-lg shadow-red-500/10"
          : "border-white/10",
      )}
    >
      {/* Live glow bar */}
      {isLive && (
        <div className="h-0.5 w-full bg-gradient-to-r from-red-500/80 via-red-400 to-red-500/80" aria-hidden="true" />
      )}

      {/* Card header */}
      <div className="p-4">
        {/* Score row */}
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
          {/* Home team */}
          <div className="flex items-center gap-2.5 min-w-0">
            <TeamBadge shortName={match.homeTeamShort} />
            <span className="truncate text-sm font-black text-white hidden sm:block">{match.homeTeamName}</span>
            <span className="truncate text-xs font-black text-white sm:hidden">{match.homeTeamShort}</span>
          </div>

          {/* Score / time */}
          <div className="flex flex-col items-center gap-1.5 shrink-0">
            {isFinished || isLive ? (
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    "tabular text-3xl font-black tracking-tight",
                    isLive ? "text-red-300" : "text-white",
                  )}
                >
                  {match.homeScore ?? 0}
                </span>
                <span className="text-lg font-black text-slate-600">–</span>
                <span
                  className={cn(
                    "tabular text-3xl font-black tracking-tight",
                    isLive ? "text-red-300" : "text-white",
                  )}
                >
                  {match.awayScore ?? 0}
                </span>
              </div>
            ) : (
              <span className="text-lg font-black text-slate-500">{t("fixtures.vs")}</span>
            )}
            <StatusBadge match={match} />
          </div>

          {/* Away team */}
          <div className="flex items-center justify-end gap-2.5 min-w-0">
            <span className="truncate text-sm font-black text-white hidden sm:block text-end">{match.awayTeamName}</span>
            <span className="truncate text-xs font-black text-white sm:hidden text-end">{match.awayTeamShort}</span>
            <TeamBadge shortName={match.awayTeamShort} />
          </div>
        </div>

        {/* Quick event summary */}
        {(isFinished || isLive) && match.events.length > 0 && (
          <QuickEventRow events={match.events} />
        )}

        {/* Expand button */}
        {hasDetail && (
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            aria-label={expanded ? t("fixtures.collapseMatch") : t("fixtures.expandMatch")}
            className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/8 bg-white/4 py-1.5 text-[10px] font-bold text-slate-400 hover:border-white/20 hover:text-white transition-colors"
          >
            {expanded ? t("fixtures.collapseMatch") : t("fixtures.expandMatch")}
            <ChevronDown
              className={cn("size-3.5 transition-transform duration-300", expanded && "rotate-180")}
              aria-hidden="true"
            />
          </button>
        )}
      </div>

      {/* Expandable detail panel */}
      <div
        className={cn(
          "overflow-hidden transition-all duration-300 ease-in-out",
          expanded ? "max-h-[1200px] opacity-100" : "max-h-0 opacity-0",
        )}
        aria-hidden={!expanded}
      >
        <div className="border-t border-white/10 px-4">
          <MatchDetail events={match.events} bonus={match.bonus} />
        </div>
      </div>
    </article>
  )
}

/* ─── Skeleton ────────────────────────────────────────────────────── */
export function MatchCardSkeleton() {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#151c29] p-4 animate-pulse">
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
        <div className="flex items-center gap-2.5">
          <div className="size-11 rounded-xl bg-white/8" />
          <div className="h-4 w-20 rounded bg-white/8 hidden sm:block" />
        </div>
        <div className="flex flex-col items-center gap-2">
          <div className="h-8 w-16 rounded-lg bg-white/8" />
          <div className="h-5 w-20 rounded-full bg-white/8" />
        </div>
        <div className="flex items-center justify-end gap-2.5">
          <div className="h-4 w-20 rounded bg-white/8 hidden sm:block" />
          <div className="size-11 rounded-xl bg-white/8" />
        </div>
      </div>
    </div>
  )
}

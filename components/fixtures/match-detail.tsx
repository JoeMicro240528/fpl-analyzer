"use client"

import * as React from "react"
import { Medal, Trophy } from "lucide-react"
import type { BonusPlayer, MatchEvent } from "@/lib/fpl-types"
import { PlayerImage } from "@/components/player-image"
import { useLanguage } from "@/components/language-provider"
import { cn } from "@/lib/utils"

/* ─── Event Icon ─────────────────────────────────────────────────── */
function EventIcon({ kind }: { kind: MatchEvent["kind"] }) {
  switch (kind) {
    case "goal":
      return <span aria-label="Goal" title="Goal" className="text-base leading-none">⚽</span>
    case "own_goal":
      return <span aria-label="Own Goal" title="Own Goal" className="text-base leading-none opacity-80">🔴</span>
    case "assist":
      return <span aria-label="Assist" title="Assist" className="text-base leading-none">🎯</span>
    case "yellow_card":
      return (
        <span
          aria-label="Yellow Card"
          className="inline-block size-4 rounded-[3px] bg-yellow-400 shadow-sm shadow-yellow-400/50"
        />
      )
    case "red_card":
      return (
        <span
          aria-label="Red Card"
          className="inline-block size-4 rounded-[3px] bg-red-500 shadow-sm shadow-red-500/50"
        />
      )
    case "penalty_missed":
      return <span aria-label="Penalty Missed" title="Penalty Missed" className="text-base leading-none">❌</span>
    case "penalty_saved":
      return <span aria-label="Penalty Saved" title="Penalty Saved" className="text-base leading-none">🧤</span>
    case "save":
      return <span aria-label="Save" title="Save" className="text-base leading-none">🧤</span>
    default:
      return null
  }
}

/* ─── Timeline Event Row ─────────────────────────────────────────── */
function TimelineEvent({
  event,
  side,
  assistantName,
}: {
  event: MatchEvent
  side: "home" | "away"
  assistantName?: string
}) {
  const { t } = useLanguage()
  const isHome = event.side === "home"

  const label =
    event.kind === "own_goal"
      ? t("fixtures.ownGoal")
      : event.kind === "penalty_missed"
      ? t("fixtures.penaltyMissed")
      : event.kind === "penalty_saved"
      ? t("fixtures.penaltySaved")
      : event.kind === "assist"
      ? t("fixtures.assist")
      : null

  return (
    <div
      className={cn(
        "relative grid items-center gap-x-3",
        "grid-cols-[1fr_2.5rem_1fr]",
      )}
    >
      {/* Home side (left) */}
      <div className={cn("flex items-center gap-2 min-w-0", isHome ? "justify-end" : "invisible")}>
        {isHome && (
          <>
            <div className="min-w-0 text-end">
              <p className="truncate text-xs font-bold text-white leading-tight">{event.playerName}</p>
              {event.kind === "goal" && assistantName && (
                <p className="text-[10px] text-slate-400 leading-tight truncate">
                  {t("fixtures.assist")}: {assistantName}
                </p>
              )}
              {label && event.kind !== "goal" && (
                <p className="text-[10px] text-slate-400 leading-tight">{label}</p>
              )}
            </div>
            <EventIcon kind={event.kind} />
          </>
        )}
      </div>

      {/* Centre minute badge */}
      <div className="flex flex-col items-center gap-0.5 z-10">
        <div className="size-1.5 rounded-full bg-white/20" />
        {event.minute > 0 && (
          <span className="tabular rounded-full bg-[#1e2a3a] px-1.5 py-0.5 text-[9px] font-black text-slate-400 border border-white/10">
            {event.minute}&apos;
          </span>
        )}
      </div>

      {/* Away side (right) */}
      <div className={cn("flex items-center gap-2 min-w-0", !isHome ? "justify-start" : "invisible")}>
        {!isHome && (
          <>
            <EventIcon kind={event.kind} />
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-white leading-tight">{event.playerName}</p>
              {event.kind === "goal" && assistantName && (
                <p className="text-[10px] text-slate-400 leading-tight truncate">
                  {t("fixtures.assist")}: {assistantName}
                </p>
              )}
              {label && event.kind !== "goal" && (
                <p className="text-[10px] text-slate-400 leading-tight">{label}</p>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

/* ─── Rank Medal ─────────────────────────────────────────────────── */
const MEDAL_STYLE: Record<1 | 2 | 3, { bg: string; text: string; label: string }> = {
  1: { bg: "bg-yellow-400/15 border-yellow-400/30 text-yellow-300", text: "text-yellow-300", label: "+3" },
  2: { bg: "bg-slate-300/10 border-slate-300/20 text-slate-200", text: "text-slate-300", label: "+2" },
  3: { bg: "bg-orange-400/10 border-orange-400/20 text-orange-300", text: "text-orange-300", label: "+1" },
}

function BonusCard({ player }: { player: BonusPlayer }) {
  const { t } = useLanguage()
  const medal = MEDAL_STYLE[player.rank]

  return (
    <div className={cn("flex items-center gap-3 rounded-2xl border p-3", medal.bg)}>
      <div className="relative shrink-0">
        <PlayerImage
          photoUrl={player.photoUrl}
          teamShortName={player.teamShort}
          playerName={player.playerName}
          size="sm"
          className="rounded-xl border border-white/10 bg-white/8"
        />
        <span
          className={cn(
            "absolute -bottom-1 -end-1 flex size-5 items-center justify-center rounded-full border border-white/10 text-[10px] font-black",
            player.rank === 1 ? "bg-yellow-400 text-yellow-900"
              : player.rank === 2 ? "bg-slate-300 text-slate-900"
              : "bg-orange-400 text-orange-900",
          )}
        >
          {player.rank}
        </span>
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-black text-white leading-tight">{player.playerName}</p>
        <p className="truncate text-[10px] text-slate-400 leading-tight">{player.keyStat}</p>
        <p className="text-[10px] font-bold text-slate-400">{t("fixtures.bpsLabel", { bps: player.bps })}</p>
      </div>
      <span className={cn("tabular text-lg font-black shrink-0", medal.text)}>{medal.label}</span>
    </div>
  )
}

/* ─── Main Match Detail ──────────────────────────────────────────── */
interface MatchDetailProps {
  events: MatchEvent[]
  bonus: BonusPlayer[]
}

export function MatchDetail({ events, bonus }: MatchDetailProps) {
  const { t } = useLanguage()

  // Build assist lookup: for each goal event, find an assist event by same side
  // that occurred (we pair them by order of occurrence on same side)
  const goalEvents = events.filter((e) => e.kind === "goal" || e.kind === "own_goal")
  const assistEvents = events.filter((e) => e.kind === "assist")

  // Pair goals with assists by side (simple sequential pairing)
  const assistBySide: Record<"home" | "away", MatchEvent[]> = {
    home: assistEvents.filter((a) => a.side === "home"),
    away: assistEvents.filter((a) => a.side === "away"),
  }
  const assistUsed: Record<"home" | "away", number> = { home: 0, away: 0 }

  const timelineEvents = events.filter((e) => e.kind !== "assist")

  return (
    <div className="flex flex-col gap-6 px-1 pt-2 pb-4">
      {/* Event Timeline */}
      <div>
        <p className="mb-3 text-[10px] font-black uppercase tracking-[0.14em] text-slate-400">
          {t("fixtures.timeline")}
        </p>
        {timelineEvents.length === 0 ? (
          <p className="rounded-xl bg-white/5 p-4 text-center text-sm text-slate-400">
            {t("fixtures.noEvents")}
          </p>
        ) : (
          <div className="relative flex flex-col gap-3">
            {/* Centre vertical line */}
            <div className="pointer-events-none absolute start-1/2 top-0 bottom-0 w-px -translate-x-1/2 bg-white/8" aria-hidden="true" />
            {timelineEvents.map((event, index) => {
              let assistantName: string | undefined
              if (event.kind === "goal") {
                const assists = assistBySide[event.side]
                const idx = assistUsed[event.side]
                if (assists[idx]) {
                  assistantName = assists[idx].playerName
                  assistUsed[event.side]++
                }
              }
              return (
                <TimelineEvent
                  key={`${event.kind}-${event.elementId}-${index}`}
                  event={event}
                  side={event.side}
                  assistantName={assistantName}
                />
              )
            })}
          </div>
        )}
      </div>

      {/* Bonus / Star Performers */}
      {bonus.length > 0 && (
        <div>
          <p className="mb-3 flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.14em] text-slate-400">
            <Trophy className="size-3.5 text-yellow-400" aria-hidden="true" />
            {t("fixtures.bonusPoints")}
          </p>
          <div className="grid gap-2 sm:grid-cols-3">
            {bonus.map((player) => (
              <BonusCard key={`bonus-${player.elementId}`} player={player} />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

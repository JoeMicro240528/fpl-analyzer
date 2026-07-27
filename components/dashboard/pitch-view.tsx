"use client"

import { Armchair, CircleAlert, TrendingUp } from "lucide-react"
import { PlayerImage } from "@/components/player-image"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import type { SquadPlayer } from "@/lib/fpl-types"
import { cn } from "@/lib/utils"
import { useLanguage } from "@/components/language-provider"

const STATUS_KEYS: Record<string, string> = {
  a: "status.available",
  d: "status.doubtful",
  i: "status.injured",
  s: "status.suspended",
  u: "status.unavailable",
  n: "status.ineligible",
}

function PlayerChip({
  player,
  compact = false,
  onPlayerSelect,
}: {
  player: SquadPlayer
  compact?: boolean
  onPlayerSelect?: (player: SquadPlayer) => void
}) {
  const { t } = useLanguage()
  const flagged = player.status !== "a"

  return (
    <Popover>
      <PopoverTrigger
        render={
          <button
            type="button"
            onClick={() => onPlayerSelect?.(player)}
            className={cn(
              "group flex w-full flex-col items-center gap-1 focus-visible:outline-none",
              compact && "opacity-90",
            )}
          >
            <span
              className={cn(
                "relative flex aspect-square w-full items-end justify-center overflow-hidden rounded-xl border bg-secondary transition-all group-hover:-translate-y-0.5 group-hover:shadow-md group-focus-visible:ring-[3px] group-focus-visible:ring-ring/50",
                player.isCaptain ? "border-primary ring-2 ring-primary/40" : "border-border",
              )}
            >
              <PlayerImage
                photoUrl={player.photoUrl}
                teamShortName={player.teamShort}
                playerName={player.webName}
                size="fill"
                className="absolute inset-0 size-full rounded-none bg-transparent"
              />

              {player.isCaptain || player.isViceCaptain ? (
                <span
                  className={cn(
                    "absolute top-0.5 left-0.5 flex size-4 items-center justify-center rounded-full text-[9px] font-bold",
                    player.isCaptain
                      ? "bg-primary text-primary-foreground"
                      : "bg-foreground text-background",
                  )}
                >
                  {player.isCaptain ? "C" : "V"}
                </span>
              ) : null}

              {flagged ? (
                <span className="absolute top-0.5 right-0.5 flex size-4 items-center justify-center rounded-full bg-destructive text-destructive-foreground">
                  <CircleAlert className="size-2.5 text-background" aria-hidden="true" />
                </span>
              ) : null}
            </span>

            <span className="w-full truncate rounded-md bg-card px-1 py-0.5 text-center text-[10px] leading-tight font-semibold text-card-foreground shadow-sm sm:text-[11px]">
              {player.webName}
            </span>
            <span
              className={cn(
                "tabular rounded-md px-1.5 text-[10px] leading-4 font-bold sm:text-[11px]",
                player.points > 0
                  ? "bg-primary/15 text-primary"
                  : "bg-secondary text-muted-foreground",
              )}
            >
              {player.points}
            </span>
          </button>
        }
      />
      <PopoverContent className="w-60" align="center">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-foreground">{player.fullName || player.webName}</p>
            <p className="text-xs text-muted-foreground">
              {player.teamName} · {player.position}
            </p>
          </div>
          <span className="tabular shrink-0 rounded-lg bg-primary/12 px-2 py-1 text-sm font-bold text-primary">
            {t("player.points", { points: player.points })}
          </span>
        </div>

        <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
          {[
            [t("player.price"), `£${player.price.toFixed(1)}m`],
            [t("player.form"), player.form],
            [t("player.pointsPerGame"), player.pointsPerGame],
            [t("player.seasonPoints"), String(player.totalPoints)],
            [t("player.ownedBy"), `${player.selectedBy}%`],
            [t("player.next"), player.nextFixture ?? t("player.tbc")],
          ].map(([label, value]) => (
            <div key={label} className="rounded-lg bg-muted px-2 py-1.5">
              <dt className="text-[10px] tracking-wide text-muted-foreground uppercase">{label}</dt>
              <dd className="tabular font-semibold text-foreground">{value}</dd>
            </div>
          ))}
        </dl>

        {player.multiplier > 1 ? (
          <p className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-primary">
            <TrendingUp className="size-3.5" aria-hidden="true" />
            {t("player.multiplier", { count: player.multiplier })}
          </p>
        ) : null}

        {player.status !== "a" ? (
          <p className="mt-3 rounded-lg bg-destructive/10 px-2.5 py-2 text-xs leading-relaxed font-medium text-destructive">
            {t(STATUS_KEYS[player.status] as any) || t("status.unavailable")}
            {player.news ? ` — ${player.news}` : ""}
          </p>
        ) : null}
      </PopoverContent>
    </Popover>
  )
}

function PlayerRow({
  players,
  onPlayerSelect,
}: {
  players: SquadPlayer[]
  onPlayerSelect?: (player: SquadPlayer) => void
}) {
  if (!players.length) return null
  return (
    <div className="flex items-start justify-center gap-1.5 sm:gap-3">
      {players.map((p) => (
        <div key={p.id} className="w-[17%] max-w-[5.5rem] min-w-0 sm:w-[15%]">
          <PlayerChip player={p} onPlayerSelect={onPlayerSelect} />
        </div>
      ))}
    </div>
  )
}

export function PitchView({
  starters,
  bench,
  formation,
  onPlayerSelect,
}: {
  starters: SquadPlayer[]
  bench: SquadPlayer[]
  formation: string
  onPlayerSelect?: (player: SquadPlayer) => void
}) {
  const { t } = useLanguage()
  const rows: SquadPlayer["position"][] = ["GKP", "DEF", "MID", "FWD"]

  return (
    <div className="flex flex-col gap-4">
      <div className="relative overflow-hidden rounded-2xl border border-pitch-line/60 bg-pitch p-3 sm:p-6">
        {/* pitch markings */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute inset-x-0 top-1/2 h-px bg-pitch-line/70" />
          <div className="absolute top-1/2 left-1/2 size-24 -translate-x-1/2 -translate-y-1/2 rounded-full border border-pitch-line/70 sm:size-32" />
          <div className="absolute top-0 left-1/2 h-10 w-40 -translate-x-1/2 rounded-b-lg border border-t-0 border-pitch-line/70 sm:h-14 sm:w-56" />
          <div className="absolute bottom-0 left-1/2 h-10 w-40 -translate-x-1/2 rounded-t-lg border border-b-0 border-pitch-line/70 sm:h-14 sm:w-56" />
        </div>

        <div className="relative flex flex-col gap-4 sm:gap-6">
          {rows.map((pos) => (
            <PlayerRow key={pos} players={starters.filter((p) => p.position === pos)} onPlayerSelect={onPlayerSelect} />
          ))}
        </div>

        <span className="absolute top-3 right-3 rounded-full bg-card/90 px-2 py-0.5 text-[10px] font-bold tracking-wider text-card-foreground uppercase backdrop-blur-sm">
          {formation}
        </span>
      </div>

      {bench.length ? (
        <div className="rounded-2xl border border-border bg-muted/60 p-3 sm:p-4">
          <p className="mb-3 flex items-center gap-1.5 text-[11px] font-bold tracking-[0.12em] text-muted-foreground uppercase">
            <Armchair className="size-3.5" aria-hidden="true" />
            {t("player.bench")}
          </p>
          <div className="grid grid-cols-4 gap-2 sm:gap-3">
            {bench.map((p) => (
              <PlayerChip key={p.id} player={p} compact onPlayerSelect={onPlayerSelect} />
            ))}
          </div>
        </div>
      ) : null}
    </div>
  )
}

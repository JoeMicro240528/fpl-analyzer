"use client"

import { ArrowDownRight, ArrowUpRight, Minus, Radio, User, Wallet } from "lucide-react"
import { CountUp } from "@/components/count-up"
import { useLanguage } from "@/components/language-provider"
import type { TeamSummary } from "@/lib/fpl-types"
import { cn } from "@/lib/utils"

function StatBlock({
  label,
  children,
  accent = false,
}: {
  label: string
  children: React.ReactNode
  accent?: boolean
}) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-[10px] font-bold tracking-[0.12em] text-muted-foreground uppercase">{label}</span>
      <span
        className={cn(
          "tabular text-2xl leading-none font-bold tracking-tight sm:text-3xl",
          accent ? "text-primary" : "text-foreground",
        )}
      >
        {children}
      </span>
    </div>
  )
}

export function TeamHeader({ team }: { team: TeamSummary }) {
  const delta = team.rankDelta
  const { t } = useLanguage()

  const gwNumber = team.gameweekLabel.replace(/[^\d]/g, "")
  const resolvedGwLabel = gwNumber ? t("gameweek.label", { number: gwNumber }) : team.gameweekLabel

  return (
    <section className="animate-rise flex flex-col gap-5 rounded-2xl border border-border bg-card p-4 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary/12 text-lg font-bold text-primary sm:size-14 sm:text-xl">
            {team.teamName.slice(0, 2).toUpperCase()}
          </span>
          <div className="min-w-0">
            <h1 className="truncate text-xl leading-tight font-bold tracking-tight text-foreground sm:text-2xl">
              {team.teamName}
            </h1>
            <p className="mt-0.5 flex items-center gap-1.5 truncate text-sm text-muted-foreground">
              <User className="size-3.5 shrink-0" aria-hidden="true" />
              {team.managerName}
              {team.region ? <span className="truncate">· {team.region}</span> : null}
            </p>
          </div>
        </div>

        <span
          className={cn(
            "inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold tracking-wide uppercase",
            team.isLive ? "bg-primary/15 text-primary" : "bg-secondary text-muted-foreground",
          )}
        >
          <Radio className={cn("size-3", team.isLive && "animate-pulse-soft")} aria-hidden="true" />
          {team.isLive ? t("header.live") : team.seasonStarted ? t("header.settled") : t("header.preSeason")}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-x-4 gap-y-5 border-t border-border pt-5 sm:grid-cols-4">
        <StatBlock label={t("header.overallRank")}>
          {team.overallRank !== null ? <CountUp value={team.overallRank} format="compact" /> : "—"}
        </StatBlock>

        <div className="flex flex-col gap-0.5">
          <span className="text-[10px] font-bold tracking-[0.12em] text-muted-foreground uppercase">{t("header.rankMove")}</span>
          <span
            className={cn(
              "tabular inline-flex items-center gap-1 text-2xl leading-none font-bold tracking-tight sm:text-3xl",
              delta === null || delta === 0
                ? "text-muted-foreground"
                : delta > 0
                  ? "text-primary"
                  : "text-destructive",
            )}
          >
            {delta === null || delta === 0 ? (
              <Minus className="size-5" aria-hidden="true" />
            ) : delta > 0 ? (
              <ArrowUpRight className="size-5" aria-hidden="true" />
            ) : (
              <ArrowDownRight className="size-5" aria-hidden="true" />
            )}
            {delta === null ? "—" : Math.abs(delta).toLocaleString("en-US")}
          </span>
        </div>

        <StatBlock label={t("header.gameweekPoints", { gameweek: resolvedGwLabel })} accent>
          <CountUp value={team.gameweekPoints} />
        </StatBlock>

        <StatBlock label={t("header.totalPoints")}>
          <CountUp value={team.totalPoints} />
        </StatBlock>
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border pt-4 text-sm">
        <span className="inline-flex items-center gap-1.5 text-muted-foreground">
          <Wallet className="size-4 text-primary" aria-hidden="true" />
          {t("header.squadValue")}
          <span className="tabular font-bold text-foreground">£{team.teamValue.toFixed(1)}m</span>
        </span>
        <span className="inline-flex items-center gap-1.5 text-muted-foreground">
          {t("header.bank")}
          <span className="tabular font-bold text-foreground">£{team.bank.toFixed(1)}m</span>
        </span>
        <span className="inline-flex items-center gap-1.5 text-muted-foreground">
          {t("header.formation")}
          <span className="font-bold text-foreground">{team.formation}</span>
        </span>
        {team.pointsHit > 0 ? (
          <span className="tabular inline-flex items-center gap-1.5 font-semibold text-destructive">
            {t("header.pointsHit", { points: team.pointsHit })}
          </span>
        ) : null}
      </div>
    </section>
  )
}

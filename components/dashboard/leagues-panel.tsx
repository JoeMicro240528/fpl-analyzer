"use client"

import { ArrowDown, ArrowUp, Minus } from "lucide-react"
import type { MiniLeague, TeamSummary } from "@/lib/fpl-types"
import { cn } from "@/lib/utils"
import { useLanguage } from "@/components/language-provider"

function Movement({ league }: { league: MiniLeague }) {
  const { t } = useLanguage()
  if (league.rank === null || league.lastRank === null || league.lastRank === 0) {
    return <Minus className="size-3.5 text-muted-foreground" aria-hidden="true" />
  }
  const delta = league.lastRank - league.rank
  if (delta === 0) return <Minus className="size-3.5 text-muted-foreground" aria-hidden="true" />
  return delta > 0 ? (
    <ArrowUp className="size-3.5 text-primary" aria-label={t("leagues.up", { delta })} />
  ) : (
    <ArrowDown className="size-3.5 text-destructive" aria-label={t("leagues.down", { delta: Math.abs(delta) })} />
  )
}

export function LeaguesPanel({ team }: { team: TeamSummary }) {
  const { t } = useLanguage()
  return (
    <section className="animate-rise flex flex-col rounded-2xl border border-border bg-card">
      <div className="flex items-center justify-between px-4 pt-4 pb-3">
        <h2 className="text-[11px] font-bold tracking-[0.14em] text-muted-foreground uppercase">{t("leagues.title")}</h2>
        <span className="tabular text-xs font-semibold text-muted-foreground">{team.leagues.length}</span>
      </div>

      {team.leagues.length === 0 ? (
        <p className="px-4 pb-4 text-sm text-muted-foreground">
          {t("leagues.empty")}
        </p>
      ) : (
        <ul className="flex flex-col">
          {team.leagues.map((league, index) => (
            <li
              key={league.id}
              className={cn(
                "flex items-center justify-between gap-3 border-t border-border px-4 py-3",
                index === 0 && "border-t",
              )}
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-foreground">{league.name}</p>
                {league.total ? (
                  <p className="tabular text-xs text-muted-foreground">
                    {t("leagues.managers", { count: league.total.toLocaleString("en-US") })}
                  </p>
                ) : null}
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <span className="tabular text-sm font-bold text-foreground">
                  {league.rank ? league.rank.toLocaleString("en-US") : "—"}
                </span>
                <Movement league={league} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

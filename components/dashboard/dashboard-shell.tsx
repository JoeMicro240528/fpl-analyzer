"use client"

import * as React from "react"
import {
  ArrowLeftRight,
  BarChart3,
  CalendarClock,
  Home,
  Sparkles,
  Trophy,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { AlertsPanel } from "@/components/dashboard/alerts-panel"
import { DeadlineStrip } from "@/components/dashboard/deadline-strip"
import { LeaguesPanel } from "@/components/dashboard/leagues-panel"
import { PitchView } from "@/components/dashboard/pitch-view"
import { QuickStats } from "@/components/dashboard/quick-stats"
import { TeamHeader } from "@/components/dashboard/team-header"
import { PlayerAssistantPage } from "@/components/player-assistant/player-assistant-page"
import { FixturesPage } from "@/components/fixtures/fixtures-page"
import { ComparePage } from "@/components/compare/compare-page"
import { TransfersPage } from "@/components/transfers/transfers-page"
import { MiniLeaguePage } from "@/components/leagues/mini-league-page"
import type { TeamSummary } from "@/lib/fpl-types"
import { cn } from "@/lib/utils"
import { useLanguage } from "@/components/language-provider"

type DashboardView = "home" | "assistant" | "compare" | "fixtures" | "transfers" | "mini-league"

const NAV_ITEMS: { id: DashboardView; label: string; icon: LucideIcon }[] = [
  { id: "home", label: "Home", icon: Home },
  { id: "assistant", label: "Player Assistant", icon: Sparkles },
  { id: "compare", label: "Compare", icon: BarChart3 },
  { id: "fixtures", label: "Fixtures", icon: CalendarClock },
  { id: "transfers", label: "Transfers", icon: ArrowLeftRight },
  { id: "mini-league", label: "Mini-League", icon: Trophy },
]

const navKeys: Record<DashboardView, string> = {
  home: "nav.home",
  assistant: "nav.playerAssistant",
  compare: "nav.compare",
  fixtures: "nav.fixtures",
  transfers: "nav.transfers",
  "mini-league": "nav.miniLeague",
}

function DashboardTabs({
  active,
  onChange,
}: {
  active: DashboardView
  onChange: (view: DashboardView) => void
}) {
  const { t } = useLanguage()
  return (
    <>
      <aside className="sticky top-20 hidden self-start rounded-2xl border border-border bg-card p-2 lg:block">
        <nav className="flex w-52 flex-col gap-1" aria-label="Dashboard sections">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const selected = active === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChange(item.id)}
                className={cn(
                  "flex items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition-colors",
                  selected
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
                aria-current={selected ? "page" : undefined}
              >
                <Icon className="size-4" aria-hidden="true" />
                <span className="truncate">{t(navKeys[item.id] as any)}</span>
              </button>
            )
          })}
        </nav>
      </aside>

      <nav
        className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 px-2 py-2 backdrop-blur lg:hidden"
        aria-label="Dashboard sections"
      >
        <div className="mx-auto grid max-w-2xl grid-cols-6 gap-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const selected = active === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChange(item.id)}
                className={cn(
                  "flex min-w-0 flex-col items-center gap-1 rounded-xl px-1.5 py-1.5 text-[10px] font-bold transition-colors",
                  selected
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
                aria-current={selected ? "page" : undefined}
              >
                <Icon className="size-4" aria-hidden="true" />
                <span className="w-full truncate">{t(navKeys[item.id] as any)}</span>
              </button>
            )
          })}
        </div>
      </nav>
    </>
  )
}

function HomeView({ team }: { team: TeamSummary }) {
  const { t } = useLanguage()
  const gwNumber = team.gameweekLabel.replace(/[^\d]/g, "")
  const resolvedGwLabel = gwNumber ? t("gameweek.label", { number: gwNumber }) : team.gameweekLabel

  return (
    <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr] lg:items-start">
      <section className="animate-rise flex min-w-0 flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-[11px] font-bold tracking-[0.14em] text-muted-foreground uppercase">
            {team.isProjectedSquad ? t("dashboard.projectedXi") : t("dashboard.lineup", { gameweek: resolvedGwLabel })}
            {team.isProjectedSquad ? (
              <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-bold tracking-normal text-accent-foreground normal-case">
                {t("header.preSeason")}
              </span>
            ) : null}
          </h2>
          <span className="text-xs text-muted-foreground">{t("dashboard.tapPlayer")}</span>
        </div>

        {team.isProjectedSquad ? (
          <p className="flex items-start gap-2 rounded-xl border border-border bg-muted/50 px-3 py-2.5 text-xs leading-relaxed text-muted-foreground">
            <CalendarClock className="mt-0.5 size-3.5 shrink-0 text-accent" aria-hidden="true" />
            {t("dashboard.preseasonNote")}
          </p>
        ) : null}

        <PitchView starters={team.starters} bench={team.bench} formation={team.formation} />

        {team.pastSeasons.length ? (
          <div className="rounded-2xl border border-border bg-card p-4">
            <h3 className="mb-3 flex items-center gap-1.5 text-[11px] font-bold tracking-[0.14em] text-muted-foreground uppercase">
              <Trophy className="size-3.5" aria-hidden="true" />
              {t("dashboard.seasonHistory")}
            </h3>
            <ul className="flex flex-col gap-2">
              {team.pastSeasons.map((season) => (
                <li key={season.season} className="flex items-center gap-3">
                  <span className="tabular w-16 shrink-0 text-xs font-semibold text-muted-foreground">
                    {season.season}
                  </span>
                  <span className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                    <span
                      className="block h-full rounded-full bg-primary"
                      style={{ width: `${Math.min(100, (season.points / 2700) * 100)}%` }}
                    />
                  </span>
                  <span className="tabular w-12 shrink-0 text-right text-xs font-bold text-foreground">
                    {season.points}
                  </span>
                  <span className="tabular hidden w-16 shrink-0 text-right text-xs text-muted-foreground sm:block">
                    {season.rank ? `${(season.rank / 1000).toFixed(0)}k` : "—"}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </section>

      <div className="flex min-w-0 flex-col gap-5">
        <QuickStats team={team} />
        <LeaguesPanel team={team} />
        <AlertsPanel alerts={team.alerts} />
      </div>
    </div>
  )
}

function PlaceholderView({ label, viewId }: { label: string; viewId: DashboardView }) {
  const { t } = useLanguage()
  return (
    <section className="rounded-2xl border border-border bg-card p-8 text-center">
      <p className="text-[11px] font-bold tracking-[0.14em] text-muted-foreground uppercase">{t(navKeys[viewId] as any)}</p>
      <h2 className="mt-2 text-xl font-bold text-foreground">{t("placeholder.title")}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
        {t("placeholder.body")}
      </p>
    </section>
  )
}

function MainContent({
  view,
  team,
  onNavigate,
}: {
  view: DashboardView
  team: TeamSummary
  onNavigate: (v: DashboardView) => void
}) {
  if (view === "home") return <HomeView team={team} />
  if (view === "assistant") return <PlayerAssistantPage embedded />
  if (view === "compare") return <ComparePage />
  if (view === "fixtures") return <FixturesPage gameweek={team.gameweek} onNavigateToAssistant={() => onNavigate("assistant")} />
  if (view === "transfers") return <TransfersPage team={team} />
  if (view === "mini-league") return <MiniLeaguePage team={team} />
  return <PlaceholderView label={NAV_ITEMS.find((item) => item.id === view)?.label ?? "Dashboard"} viewId={view} />
}

export function DashboardShell({ team }: { team: TeamSummary }) {
  const [view, setView] = React.useState<DashboardView>("home")

  return (
    <div className="flex flex-col gap-5 pb-20 lg:pb-0">
      <TeamHeader team={team} />
      <DeadlineStrip deadline={team.deadline} label={team.deadlineLabel} gameweekLabel={team.gameweekLabel} />

      <div className="grid gap-5 lg:grid-cols-[auto_1fr] lg:items-start">
        <DashboardTabs active={view} onChange={setView} />
        <main className="min-w-0">
          <MainContent view={view} team={team} onNavigate={setView} />
        </main>
      </div>
    </div>
  )
}

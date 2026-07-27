"use client"

import * as React from "react"
import {
  Activity,
  AlertTriangle,
  BadgePlus,
  BarChart3,
  CalendarClock,
  Check,
  ChevronDown,
  CircleDollarSign,
  Crown,
  Filter,
  Gauge,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Target,
  Users,
  X,
  Zap,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { PitchView } from "@/components/dashboard/pitch-view"
import { PlayerImage } from "@/components/player-image"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import type {
  AssistantPosition,
  CaptainPick,
  CaptainWindow,
  PlayerAssistantData,
  PlayerRecommendation,
  SquadPlayer,
} from "@/lib/fpl-types"
import { cn } from "@/lib/utils"
import { useLanguage } from "@/components/language-provider"

const MONEY = "\u00a3"
const POSITIONS: ("All" | AssistantPosition)[] = ["All", "GK", "DEF", "MID", "FWD"]
const SORTS = ["Best Value", "Best Form", "Easiest Fixtures", "Most Points"] as const
type SortMode = (typeof SORTS)[number]

const reasonIcon = {
  form: Activity,
  fixture: CalendarClock,
  safety: ShieldCheck,
  ceiling: Target,
}

function scoreTone(score: number) {
  if (score >= 76) return "bg-emerald-400 text-[#06110b]"
  if (score >= 58) return "bg-yellow-300 text-[#181200]"
  return "bg-slate-500 text-white"
}

function fixtureTone(difficulty: number) {
  if (difficulty <= 2) return "bg-emerald-400"
  if (difficulty >= 4) return "bg-red-500"
  return "bg-yellow-300"
}

function positionOrder(position: AssistantPosition) {
  return { GK: 0, DEF: 1, MID: 2, FWD: 3 }[position]
}

function PlayerAvatar({ player, size = "lg" }: { player: PlayerRecommendation; size?: "sm" | "md" | "lg" }) {
  const { t } = useLanguage()
  const round = {
    sm: "rounded-xl",
    md: "rounded-2xl",
    lg: "rounded-3xl",
  }

  return (
    <div className="relative shrink-0">
      <PlayerImage
        photoUrl={player.photoUrl}
        teamShortName={player.teamShort}
        playerName={player.webName}
        size={size}
        className={cn("border border-white/10 bg-white/8", round[size])}
      />
      {player.status !== "a" ? (
        <Tooltip>
          <TooltipTrigger
            render={
              <span
                className={cn(
                  "absolute right-1 top-1 size-3 rounded-full ring-2 ring-[#111722]",
                  player.status === "d" ? "bg-orange-400" : "bg-red-500",
                )}
              />
            }
          />
          <TooltipContent>
            {player.news || t(player.status === "d" ? "status.doubtful" : "status.unavailable")}
          </TooltipContent>
        </Tooltip>
      ) : null}
    </div>
  )
}

function ConfidenceRing({ value, size = "lg" }: { value: number; size?: "sm" | "lg" }) {
  const { t } = useLanguage()
  return (
    <div
      className={cn(
        "grid shrink-0 place-items-center rounded-full",
        size === "lg" ? "size-24" : "size-14",
      )}
      style={{
        background: `conic-gradient(#00ff87 ${value * 3.6}deg, rgba(255,255,255,0.12) 0deg)`,
      }}
      aria-label={`Confidence ${value}%`}
    >
      <div className={cn("grid place-items-center rounded-full bg-[#111722]", size === "lg" ? "size-20" : "size-11")}>
        <span className={cn("tabular font-black tracking-tight text-white", size === "lg" ? "text-2xl" : "text-sm")}>
          {value}%
        </span>
        {size === "lg" ? <span className="-mt-1 text-[10px] font-bold uppercase text-slate-400">{t("assistant.confidence")}</span> : null}
      </div>
    </div>
  )
}

function CaptainHero({
  window,
  mode,
  onModeChange,
}: {
  window: CaptainWindow
  mode: "current" | "next"
  onModeChange: (mode: "current" | "next") => void
}) {
  const { t } = useLanguage()
  const pick = window.recommended

  return (
    <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#151c29] p-[1px] shadow-2xl shadow-[#37003c]/25">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_0%,rgba(0,255,135,0.20),transparent_28%),linear-gradient(135deg,rgba(55,0,60,0.95),rgba(21,28,41,0.92)_45%,rgba(17,23,34,0.96))]" />
      <div className="relative rounded-3xl p-4 sm:p-6 lg:p-7">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.16em] text-[#00ff87]">
              <Crown className="size-4" aria-hidden="true" />
              {t("assistant.captainSuggestion")}
            </p>
            <h1 className="mt-1 text-2xl font-black tracking-tight text-white sm:text-3xl">{t("assistant.title")}</h1>
          </div>
          <div className="inline-flex rounded-xl border border-white/10 bg-black/20 p-1">
            {[
              ["current", t("assistant.thisGameweek")],
              ["next", t("assistant.nextGameweek")],
            ].map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => onModeChange(key as "current" | "next")}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-xs font-bold transition-colors",
                  mode === key ? "bg-[#00ff87] text-[#08120d]" : "text-slate-300 hover:text-white",
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {pick ? (
          <div className="grid gap-5 lg:grid-cols-[1fr_23rem] lg:items-end">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <PlayerAvatar player={pick} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-white/10 bg-white/10 px-2 py-1 text-xs font-black text-white">
                    {pick.teamShort}
                  </span>
                  <span className="rounded-full bg-[#37003c] px-2 py-1 text-xs font-black text-white">
                    {t(`position.${pick.position}` as any)}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#00ff87] px-2 py-1 text-xs font-black text-[#08120d]">
                    <ShieldCheck className="size-3" aria-hidden="true" />
                    {t("assistant.armbandPick")}
                  </span>
                </div>
                <h2 className="mt-3 truncate text-4xl font-black tracking-tight text-white sm:text-5xl">
                  {pick.webName}
                </h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {pick.reasonTags.map((tag) => {
                    const Icon = reasonIcon[tag.icon]
                    return (
                      <span
                        key={tag.label}
                        className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/10 px-3 py-1.5 text-xs font-bold text-slate-100"
                      >
                        <Icon className="size-3.5 text-[#00ff87]" aria-hidden="true" />
                        {tag.label}
                      </span>
                    )
                  })}
                </div>
              </div>
              <ConfidenceRing value={pick.confidence} />
            </div>

            <div>
              <p className="mb-2 text-[11px] font-black uppercase tracking-[0.14em] text-slate-300">{t("assistant.otherOptions")}</p>
              <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-1">
                {window.alternatives.map((alt) => (
                  <div key={alt.id} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-black/20 p-3">
                    <PlayerAvatar player={alt} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-black text-white">{alt.webName}</p>
                      <p className="truncate text-xs text-slate-400">{alt.reasonTags[0]?.label ?? alt.nextFixture}</p>
                    </div>
                    <span className="tabular rounded-lg bg-white/10 px-2 py-1 text-xs font-black text-[#00ff87]">
                      {alt.confidence}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-white/10 bg-black/20 p-6 text-sm text-slate-300">
            {t("assistant.unavailableCaptain", { label: window.label })}
          </div>
        )}
      </div>
    </section>
  )
}

const sortKeys: Record<SortMode, string> = {
  "Best Value": "sort.bestValue",
  "Best Form": "sort.bestForm",
  "Easiest Fixtures": "sort.easiestFixtures",
  "Most Points": "sort.mostPoints",
}

function FilterBar({
  data,
  position,
  setPosition,
  maxPrice,
  setMaxPrice,
  team,
  setTeam,
  sort,
  setSort,
  query,
  setQuery,
  onReset,
}: {
  data: PlayerAssistantData
  position: "All" | AssistantPosition
  setPosition: (value: "All" | AssistantPosition) => void
  maxPrice: number
  setMaxPrice: (value: number) => void
  team: string
  setTeam: (value: string) => void
  sort: SortMode
  setSort: (value: SortMode) => void
  query: string
  setQuery: (value: string) => void
  onReset: () => void
}) {
  const [open, setOpen] = React.useState(false)
  const { t } = useLanguage()

  const filterContent = (
    <div className="grid gap-3 lg:grid-cols-[1.2fr_1fr_1fr_1fr_1fr] lg:items-end">
      <div>
        <p className="mb-2 text-[10px] font-black uppercase tracking-[0.14em] text-slate-400">{t("assistant.position")}</p>
        <div className="flex flex-wrap gap-1.5">
          {POSITIONS.map((pos) => (
            <button
              key={pos}
              type="button"
              onClick={() => setPosition(pos)}
              className={cn(
                "rounded-full px-3 py-1.5 text-xs font-black transition-colors",
                position === pos ? "bg-[#00ff87] text-[#08120d]" : "bg-white/8 text-slate-300 hover:bg-white/12",
              )}
            >
              {pos === "All" ? t("filters.all") : t(`position.${pos}` as any)}
            </button>
          ))}
        </div>
      </div>

      <label className="block">
        <span className="mb-2 block text-[10px] font-black uppercase tracking-[0.14em] text-slate-400">
          {t("assistant.maxPrice", { price: maxPrice.toFixed(1) })}
        </span>
        <input
          type="range"
          min="4"
          max="15"
          step="0.5"
          value={maxPrice}
          onChange={(event) => setMaxPrice(Number(event.target.value))}
          className="w-full accent-[#00ff87]"
        />
      </label>

      <label className="block">
        <span className="mb-2 block text-[10px] font-black uppercase tracking-[0.14em] text-slate-400">{t("assistant.team")}</span>
        <select
          value={team}
          onChange={(event) => setTeam(event.target.value)}
          className="h-10 w-full rounded-xl border border-white/10 bg-[#111722] px-3 text-sm font-bold text-white outline-none focus:border-[#00ff87]"
        >
          <option value="All">{t("assistant.allTeams")}</option>
          {data.teams.map((item) => (
            <option key={item.id} value={item.shortName}>
              {item.name}
            </option>
          ))}
        </select>
      </label>

      <label className="block">
        <span className="mb-2 block text-[10px] font-black uppercase tracking-[0.14em] text-slate-400">{t("assistant.sort")}</span>
        <select
          value={sort}
          onChange={(event) => setSort(event.target.value as SortMode)}
          className="h-10 w-full rounded-xl border border-white/10 bg-[#111722] px-3 text-sm font-bold text-white outline-none focus:border-[#00ff87]"
        >
          {SORTS.map((item) => (
            <option key={item} value={item}>{t(sortKeys[item] as any)}</option>
          ))}
        </select>
      </label>

      <label className="block">
        <span className="mb-2 block text-[10px] font-black uppercase tracking-[0.14em] text-slate-400">{t("assistant.search")}</span>
        <span className="flex h-10 items-center gap-2 rounded-xl border border-white/10 bg-[#111722] px-3 focus-within:border-[#00ff87]">
          <Search className="size-4 text-slate-400" aria-hidden="true" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t("assistant.playerName")}
            className="min-w-0 flex-1 bg-transparent text-sm font-bold text-white outline-none placeholder:text-slate-500"
          />
        </span>
      </label>
    </div>
  )

  return (
    <div className="sticky top-16 z-10 rounded-2xl border border-white/10 bg-[#151c29]/95 p-3 shadow-xl shadow-black/20 backdrop-blur">
      <div className="flex items-center justify-between gap-3 lg:hidden">
        <button type="button" onClick={() => setOpen((value) => !value)} className="inline-flex items-center gap-2 text-sm font-black text-white">
          <Filter className="size-4 text-[#00ff87]" aria-hidden="true" />
          {t("assistant.filters")}
          <ChevronDown className={cn("size-4 transition-transform", open && "rotate-180")} aria-hidden="true" />
        </button>
        <Button type="button" variant="ghost" onClick={onReset} className="text-slate-300">
          {t("assistant.reset")}
        </Button>
      </div>
      <div className={cn("mt-3 lg:mt-0", !open && "hidden lg:block")}>{filterContent}</div>
    </div>
  )
}

function PlayerCard({
  player,
  selected,
  onAdd,
}: {
  player: PlayerRecommendation
  selected: boolean
  onAdd: (player: PlayerRecommendation) => void
}) {
  const { t } = useLanguage()
  return (
    <article className="group rounded-2xl border border-white/10 bg-[#151c29] p-4 shadow-lg shadow-black/15 transition-all hover:-translate-y-1 hover:border-[#00ff87]/40 hover:shadow-[#37003c]/20">
      <div className="flex items-start gap-3">
        <PlayerAvatar player={player} size="md" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="truncate text-base font-black text-white">{player.webName}</h3>
            <span className="rounded-md bg-[#37003c] px-1.5 py-0.5 text-[10px] font-black text-white">
              {t(`position.${player.position}` as any)}
            </span>
          </div>
          <p className="mt-1 text-xs font-bold text-slate-400">
            {player.teamShort} · {MONEY}{player.price.toFixed(1)}m
          </p>
        </div>
        <button
          type="button"
          disabled={selected}
          onClick={() => onAdd(player)}
          aria-label={t("assistant.addComparison", { name: player.webName })}
          className={cn(
            "grid size-9 shrink-0 place-items-center rounded-xl border transition-colors",
            selected
              ? "border-[#00ff87]/30 bg-[#00ff87]/15 text-[#00ff87]"
              : "border-white/10 bg-white/8 text-white hover:border-[#00ff87] hover:text-[#00ff87]",
          )}
        >
          {selected ? <Check className="size-4" aria-hidden="true" /> : <Plus className="size-4" aria-hidden="true" />}
        </button>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <span className={cn("rounded-full px-3 py-1 text-xs font-black", scoreTone(player.recommendationScore))}>
          {t(`tier.${player.recommendationTier}` as any)} · {player.recommendationScore}
        </span>
        <span className="flex items-center gap-1 text-xs font-bold text-slate-400">
          <Star className="size-3.5 fill-[#00ff87] text-[#00ff87]" aria-hidden="true" />
          {t("player.value", { score: player.valueScore })}
        </span>
      </div>

      <dl className="mt-4 grid grid-cols-3 gap-2">
        <div className="rounded-xl bg-white/6 p-2">
          <dt className="text-[10px] font-black uppercase tracking-wide text-slate-500">{t("player.form")}</dt>
          <dd className="tabular text-sm font-black text-white">{player.form.toFixed(1)}</dd>
        </div>
        <div className="rounded-xl bg-white/6 p-2">
          <dt className="text-[10px] font-black uppercase tracking-wide text-slate-500">{t("player.pointsLabel")}</dt>
          <dd className="tabular text-sm font-black text-white">{player.totalPoints}</dd>
        </div>
        <div className="rounded-xl bg-white/6 p-2">
          <dt className="text-[10px] font-black uppercase tracking-wide text-slate-500">{t("player.next")}</dt>
          <dd className="flex items-center gap-1.5 text-sm font-black text-white">
            <span className={cn("size-2.5 rounded-full", fixtureTone(player.fixtureDifficulty))} />
            <span className="truncate">{player.nextFixture}</span>
          </dd>
        </div>
      </dl>
    </article>
  )
}

function SkeletonCards() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 9 }).map((_, index) => (
        <div key={index} className="rounded-2xl border border-white/10 bg-[#151c29] p-4">
          <div className="flex gap-3">
            <div className="size-14 animate-pulse rounded-2xl bg-white/10" />
            <div className="flex-1 space-y-2 pt-1">
              <div className="h-4 w-2/3 animate-pulse rounded bg-white/10" />
              <div className="h-3 w-1/3 animate-pulse rounded bg-white/10" />
            </div>
          </div>
          <div className="mt-5 h-7 w-32 animate-pulse rounded-full bg-white/10" />
          <div className="mt-4 grid grid-cols-3 gap-2">
            <div className="h-14 animate-pulse rounded-xl bg-white/10" />
            <div className="h-14 animate-pulse rounded-xl bg-white/10" />
            <div className="h-14 animate-pulse rounded-xl bg-white/10" />
          </div>
        </div>
      ))}
    </div>
  )
}

function ComparisonTray({
  players,
  open,
  setOpen,
  onRemove,
  embedded = false,
}: {
  players: PlayerRecommendation[]
  open: boolean
  setOpen: (value: boolean) => void
  onRemove: (id: number) => void
  embedded?: boolean
}) {
  const { t } = useLanguage()
  if (players.length === 0) return null

  return (
    <div
      className={cn(
        "z-40 border-t border-white/10 bg-[#0f1520]/95 px-4 py-3 text-white shadow-2xl shadow-black backdrop-blur",
        embedded ? "sticky bottom-16 rounded-2xl border border-white/10 sm:bottom-3" : "fixed inset-x-0 bottom-0",
      )}
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <p className="mr-auto flex items-center gap-2 text-xs font-black uppercase tracking-[0.14em] text-slate-300">
            <BadgePlus className="size-4 text-[#00ff87]" aria-hidden="true" />
            {t("assistant.compareTray")}
          </p>
          <div className="flex -space-x-2">
            {players.map((player) => (
              <button
                key={player.id}
                type="button"
                onClick={() => onRemove(player.id)}
                className="relative rounded-full ring-2 ring-[#0f1520]"
                title={t("assistant.removePlayer", { name: player.webName })}
              >
                <PlayerAvatar player={player} size="sm" />
              </button>
            ))}
          </div>
          <Button
            type="button"
            onClick={() => setOpen(!open)}
            className="bg-[#00ff87] font-black text-[#08120d] hover:bg-[#00e079]"
          >
            <BarChart3 className="size-4" aria-hidden="true" />
            {open ? t("assistant.hideCompare") : t("assistant.compareNow")}
          </Button>
        </div>

        {open ? (
          <div className="grid gap-3 border-t border-white/10 pt-3 md:grid-cols-3">
            {players.map((player) => (
              <div key={player.id} className="rounded-2xl border border-white/10 bg-white/6 p-3">
                <div className="flex items-center gap-3">
                  <PlayerAvatar player={player} size="sm" />
                  <div className="min-w-0">
                    <p className="truncate font-black">{player.webName}</p>
                    <p className="text-xs text-slate-400">
                      {t(`position.${player.position}` as any)} · {MONEY}{player.price.toFixed(1)}m
                    </p>
                  </div>
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-lg bg-black/20 p-2">
                    <p className="text-[10px] text-slate-500">{t("player.score")}</p>
                    <p className="tabular font-black text-[#00ff87]">{player.recommendationScore}</p>
                  </div>
                  <div className="rounded-lg bg-black/20 p-2">
                    <p className="text-[10px] text-slate-500">{t("player.form")}</p>
                    <p className="tabular font-black">{player.form.toFixed(1)}</p>
                  </div>
                  <div className="rounded-lg bg-black/20 p-2">
                    <p className="text-[10px] text-slate-500">{t("player.pts")}</p>
                    <p className="tabular font-black">{player.totalPoints}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  )
}

function buildSuggestedTeam(players: PlayerRecommendation[], budget: number) {
  const needed: Record<AssistantPosition, number> = { GK: 2, DEF: 5, MID: 5, FWD: 3 }
  const selected: PlayerRecommendation[] = []
  let remaining = budget

  for (const position of ["GK", "DEF", "MID", "FWD"] as AssistantPosition[]) {
    const pool = players
      .filter((player) => player.position === position && player.status === "a")
      .sort((a, b) => b.valueScore - a.valueScore || b.recommendationScore - a.recommendationScore)

    for (const player of pool) {
      if (selected.filter((item) => item.position === position).length >= needed[position]) break
      const slotsLeft = 15 - selected.length
      const floor = (slotsLeft - 1) * 4
      if (player.price <= remaining - floor) {
        selected.push(player)
        remaining -= player.price
      }
    }
  }

  return selected.sort((a, b) => positionOrder(a.position) - positionOrder(b.position) || b.recommendationScore - a.recommendationScore)
}

function TeamBuilderModal({
  players,
  onClose,
}: {
  players: PlayerRecommendation[]
  onClose: () => void
}) {
  const [budget, setBudget] = React.useState(100)
  const [seed, setSeed] = React.useState(0)
  const { t } = useLanguage()
  const suggested = React.useMemo(() => {
    const rotated = [...players.slice(seed), ...players.slice(0, seed)]
    return buildSuggestedTeam(rotated, budget)
  }, [budget, players, seed])
  const spend = suggested.reduce((sum, player) => sum + player.price, 0)

  return (
    <div className="fixed inset-0 z-50 grid place-items-end bg-black/60 p-3 backdrop-blur-sm sm:place-items-center" role="dialog" aria-modal="true">
      <div className="max-h-[90dvh] w-full max-w-2xl overflow-auto rounded-3xl border border-white/10 bg-[#151c29] p-5 text-white shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-black uppercase tracking-[0.14em] text-[#00ff87]">{t("assistant.buildTeam")}</p>
            <h2 className="mt-1 text-2xl font-black tracking-tight">{t("builder.title")}</h2>
          </div>
          <Button type="button" size="icon" variant="ghost" onClick={onClose} className="text-slate-300">
            <X className="size-4" aria-hidden="true" />
          </Button>
        </div>

        <label className="mt-5 block rounded-2xl border border-white/10 bg-white/6 p-4">
          <span className="flex items-center justify-between text-sm font-black">
            {t("builder.totalBudget")}
            <span className="tabular text-[#00ff87]">{MONEY}{budget.toFixed(1)}m</span>
          </span>
          <input
            type="range"
            min="82"
            max="105"
            step="0.5"
            value={budget}
            onChange={(event) => setBudget(Number(event.target.value))}
            className="mt-3 w-full accent-[#00ff87]"
          />
        </label>

        <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-slate-300">
          <span className="tabular font-bold">{t("builder.spent", { amount: spend.toFixed(1) })}</span>
          <span className="tabular font-bold">{t("builder.players", { count: suggested.length })}</span>
          <Button type="button" variant="outline" onClick={() => setSeed((value) => (value + 7) % Math.max(players.length, 1))}>
            <RefreshCw className="size-4" aria-hidden="true" />
            {t("builder.regenerate")}
          </Button>
        </div>

        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {suggested.map((player) => (
            <div key={player.id} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-black/20 p-3">
              <PlayerAvatar player={player} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-black">{player.webName}</p>
                <p className="text-xs text-slate-400">
                  {t(`position.${player.position}` as any)} · {player.teamShort} · {MONEY}{player.price.toFixed(1)}m
                </p>
              </div>
              <span className={cn("rounded-full px-2 py-1 text-xs font-black", scoreTone(player.recommendationScore))}>
                {player.recommendationScore}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose}>
            {t("builder.close")}
          </Button>
          <Button type="button" onClick={onClose} className="bg-[#00ff87] font-black text-[#08120d] hover:bg-[#00e079]">
            {t("builder.accept")}
          </Button>
        </div>
      </div>
    </div>
  )
}

const SUGGESTED_FORMATIONS = ["3-4-3", "3-5-2", "4-4-2", "4-3-3", "4-5-1", "5-3-2", "5-4-1"] as const
type SuggestedFormation = (typeof SUGGESTED_FORMATIONS)[number]

const SUGGESTED_SQUAD_NEEDS: Record<AssistantPosition, number> = { GK: 2, DEF: 5, MID: 5, FWD: 3 }
const SUGGESTED_POSITIONS: AssistantPosition[] = ["GK", "DEF", "MID", "FWD"]
const TO_SQUAD_POSITION: Record<AssistantPosition, SquadPlayer["position"]> = {
  GK: "GKP",
  DEF: "DEF",
  MID: "MID",
  FWD: "FWD",
}

function getFormationNeeds(formation: SuggestedFormation): Record<SquadPlayer["position"], number> {
  const [def, mid, fwd] = formation.split("-").map(Number)
  return { GKP: 1, DEF: def, MID: mid, FWD: fwd }
}

function buildSuggestedSquad(players: PlayerRecommendation[], budget: number, seed: number) {
  const pool = players
    .filter((player) => player.status !== "u" && player.status !== "n")
    .map((player) => ({
      player,
      score:
        player.recommendationScore * 2 +
        player.valueScore +
        player.form * 3 +
        (player.status === "a" ? 12 : 0) +
        ((player.id + seed * 17) % 23),
    }))
    .sort((a, b) => b.score - a.score || b.player.totalPoints - a.player.totalPoints)
    .map(({ player }) => player)

  const selected: PlayerRecommendation[] = []
  const teamCounts = new Map<string, number>()
  let remaining = budget
  const cheapestByPosition = new Map<AssistantPosition, number>()

  for (const position of SUGGESTED_POSITIONS) {
    const cheapest = pool
      .filter((player) => player.position === position)
      .sort((a, b) => a.price - b.price)[0]?.price
    cheapestByPosition.set(position, cheapest ?? 4)
  }

  function countPosition(position: AssistantPosition) {
    return selected.filter((player) => player.position === position).length
  }

  function reserveAfter(candidate: PlayerRecommendation) {
    return SUGGESTED_POSITIONS.reduce((sum, position) => {
      const picked = countPosition(position) + (candidate.position === position ? 1 : 0)
      return sum + Math.max(0, SUGGESTED_SQUAD_NEEDS[position] - picked) * (cheapestByPosition.get(position) ?? 4)
    }, 0)
  }

  for (const position of SUGGESTED_POSITIONS) {
    while (countPosition(position) < SUGGESTED_SQUAD_NEEDS[position]) {
      const candidate = pool.find((player) => {
        if (player.position !== position) return false
        if (selected.some((item) => item.id === player.id)) return false
        if ((teamCounts.get(player.teamShort) ?? 0) >= 3) return false
        return player.price <= remaining - reserveAfter(player) + 0.05
      })

      if (!candidate) break
      selected.push(candidate)
      remaining -= candidate.price
      teamCounts.set(candidate.teamShort, (teamCounts.get(candidate.teamShort) ?? 0) + 1)
    }
  }

  return selected.sort(
    (a, b) => positionOrder(a.position) - positionOrder(b.position) || b.recommendationScore - a.recommendationScore,
  )
}

function toPitchSquad(
  selected: PlayerRecommendation[],
  formation: SuggestedFormation,
  captainPick: CaptainPick | null,
) {
  const needs = getFormationNeeds(formation)
  const byPosition = new Map<SquadPlayer["position"], PlayerRecommendation[]>()
  const captainId =
    selected.find((player) => player.id === captainPick?.id)?.id ??
    selected
      .filter((player) => player.position === "MID" || player.position === "FWD")
      .sort((a, b) => b.recommendationScore - a.recommendationScore)[0]?.id
  const viceCaptainId = selected
    .filter((player) => player.id !== captainId && (player.position === "MID" || player.position === "FWD"))
    .sort((a, b) => b.recommendationScore - a.recommendationScore)[0]?.id

  for (const player of selected) {
    const position = TO_SQUAD_POSITION[player.position]
    byPosition.set(position, [...(byPosition.get(position) ?? []), player])
  }

  for (const position of ["GKP", "DEF", "MID", "FWD"] as SquadPlayer["position"][]) {
    byPosition.set(
      position,
      (byPosition.get(position) ?? []).sort((a, b) => b.recommendationScore - a.recommendationScore),
    )
  }

  const starters: PlayerRecommendation[] = []
  const bench: PlayerRecommendation[] = []

  for (const position of ["GKP", "DEF", "MID", "FWD"] as SquadPlayer["position"][]) {
    const group = byPosition.get(position) ?? []
    starters.push(...group.slice(0, needs[position]))
    bench.push(...group.slice(needs[position]))
  }

  const orderedBench = [
    ...bench.filter((player) => player.position === "GK"),
    ...bench.filter((player) => player.position !== "GK").sort((a, b) => b.recommendationScore - a.recommendationScore),
  ]

  function convert(player: PlayerRecommendation, order: number, isBench: boolean): SquadPlayer {
    return {
      id: player.id,
      webName: player.webName,
      fullName: player.fullName,
      position: TO_SQUAD_POSITION[player.position],
      teamShort: player.teamShort,
      teamName: player.teamName,
      price: player.price,
      points: player.totalPoints,
      multiplier: player.id === captainId ? 2 : 1,
      isCaptain: player.id === captainId,
      isViceCaptain: player.id === viceCaptainId,
      isBench,
      benchOrder: order,
      status: player.status,
      news: player.news,
      chanceOfPlaying: null,
      form: player.form.toFixed(1),
      pointsPerGame: player.pointsPerGame.toFixed(1),
      selectedBy: player.selectedBy.toFixed(1),
      totalPoints: player.totalPoints,
      photoUrl: player.photoUrl,
      nextFixture: player.nextFixture,
      priceChange: 0,
    }
  }

  return {
    starters: starters.map((player, index) => convert(player, index + 1, false)),
    bench: orderedBench.map((player, index) => convert(player, index + 12, true)),
  }
}

function TeamBuilderPitchPanel({
  players,
  recommendationList,
  captainPick,
  onClose,
}: {
  players: PlayerRecommendation[]
  recommendationList: PlayerRecommendation[]
  captainPick: CaptainPick | null
  onClose: () => void
}) {
  const [step, setStep] = React.useState<"budget" | "result">("budget")
  const [budget, setBudget] = React.useState(100)
  const [formation, setFormation] = React.useState<SuggestedFormation>("3-4-3")
  const [seed, setSeed] = React.useState(0)
  const [selected, setSelected] = React.useState<PlayerRecommendation[]>([])
  const [swapMode, setSwapMode] = React.useState(false)
  const [swapTargetId, setSwapTargetId] = React.useState<number | null>(null)
  const { t } = useLanguage()

  const spend = selected.reduce((sum, player) => sum + player.price, 0)
  const remaining = budget - spend
  const complete = selected.length === 15
  const target = selected.find((player) => player.id === swapTargetId) ?? null
  const pitchSquad = React.useMemo(() => toPitchSquad(selected, formation, captainPick), [captainPick, formation, selected])

  const alternatives = React.useMemo(() => {
    if (!target) return []
    const selectedIds = new Set(selected.map((player) => player.id))
    const teamCounts = new Map<string, number>()
    for (const player of selected) {
      if (player.id !== target.id) teamCounts.set(player.teamShort, (teamCounts.get(player.teamShort) ?? 0) + 1)
    }

    return recommendationList
      .filter((player) => player.position === target.position)
      .filter((player) => player.status !== "u" && player.status !== "n")
      .filter((player) => !selectedIds.has(player.id))
      .filter((player) => player.price <= remaining + target.price + 0.05)
      .filter((player) => (teamCounts.get(player.teamShort) ?? 0) < 3)
      .sort((a, b) => b.recommendationScore - a.recommendationScore || b.valueScore - a.valueScore)
      .slice(0, 8)
  }, [recommendationList, remaining, selected, target])

  function generate(nextSeed = seed) {
    setSelected(buildSuggestedSquad(players, budget, nextSeed))
    setStep("result")
    setSwapTargetId(null)
  }

  function regenerate() {
    setSeed((current) => {
      const next = current + 1
      setSelected(buildSuggestedSquad(players, budget, next))
      setSwapTargetId(null)
      return next
    })
  }

  function replaceTarget(replacement: PlayerRecommendation) {
    if (!target) return
    setSelected((current) => current.map((player) => (player.id === target.id ? replacement : player)))
    setSwapTargetId(null)
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#111722] text-white" role="dialog" aria-modal="true">
      <div className="sticky top-0 z-20 border-b border-white/10 bg-[#111722]/95 px-4 py-3 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] font-black uppercase tracking-[0.16em] text-[#00ff87]">{t("assistant.buildTeam")}</p>
            <h2 className="truncate text-xl font-black tracking-tight sm:text-2xl">{t("builder.title")}</h2>
          </div>
          <Button type="button" size="icon" variant="ghost" onClick={onClose} className="text-slate-300">
            <X className="size-4" aria-hidden="true" />
          </Button>
        </div>
      </div>

      {step === "budget" ? (
        <div className="mx-auto grid min-h-[calc(100dvh-4.5rem)] max-w-3xl place-items-center px-4 py-8">
          <div className="w-full rounded-3xl border border-white/10 bg-[#151c29] p-5 shadow-2xl shadow-black/20 sm:p-6">
            <label className="block">
              <span className="flex items-center justify-between text-sm font-black">
                {t("builder.totalBudget")}
                <span className="tabular text-[#00ff87]">{MONEY}{budget.toFixed(1)}m</span>
              </span>
              <input
                type="range"
                min="82"
                max="105"
                step="0.5"
                value={budget}
                onChange={(event) => setBudget(Number(event.target.value))}
                className="mt-4 w-full accent-[#00ff87]"
              />
            </label>
            <label className="mt-4 block">
              <span className="mb-2 block text-[10px] font-black uppercase tracking-[0.14em] text-slate-400">
                {t("builder.budgetInput")}
              </span>
              <input
                type="number"
                min="82"
                max="105"
                step="0.5"
                value={budget}
                onChange={(event) => setBudget(Math.min(105, Math.max(82, Number(event.target.value))))}
                className="h-11 w-full rounded-xl border border-white/10 bg-[#111722] px-3 text-base font-black text-white outline-none focus:border-[#00ff87]"
              />
            </label>
            <Button
              type="button"
              onClick={() => generate()}
              className="mt-5 h-11 w-full bg-[#00ff87] font-black text-[#08120d] hover:bg-[#00e079]"
            >
              <Sparkles className="size-4" aria-hidden="true" />
              {t("builder.generate")}
            </Button>
          </div>
        </div>
      ) : (
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-5 pb-28 sm:px-6">
          <div className="sticky top-[4.25rem] z-10 rounded-2xl border border-white/10 bg-[#151c29]/95 p-3 shadow-xl shadow-black/20 backdrop-blur">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
              <div className="grid grid-cols-3 gap-2 rounded-xl bg-black/20 p-2 text-xs font-black sm:grid-cols-4 lg:min-w-80">
                <span className="tabular rounded-lg bg-white/8 px-2 py-1.5">{t("builder.spent", { amount: spend.toFixed(1) })}</span>
                <span className={cn("tabular rounded-lg px-2 py-1.5", remaining >= 0 ? "bg-[#00ff87]/15 text-[#00ff87]" : "bg-red-500/15 text-red-200")}>
                  {t("builder.left", { amount: remaining.toFixed(1) })}
                </span>
                <span className="tabular rounded-lg bg-white/8 px-2 py-1.5">{t("builder.players", { count: selected.length })}</span>
                <span className="hidden rounded-lg bg-white/8 px-2 py-1.5 sm:inline">{formation}</span>
              </div>

              <div className="flex flex-1 flex-wrap gap-1.5">
                {SUGGESTED_FORMATIONS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setFormation(item)}
                    className={cn(
                      "rounded-full px-3 py-1.5 text-xs font-black transition-colors",
                      formation === item ? "bg-[#00ff87] text-[#08120d]" : "bg-white/8 text-slate-300 hover:bg-white/12",
                    )}
                  >
                    {item}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="outline" onClick={regenerate}>
                  <RefreshCw className="size-4" aria-hidden="true" />
                  {t("builder.regenerate")}
                </Button>
                <Button
                  type="button"
                  variant={swapMode ? "default" : "outline"}
                  onClick={() => {
                    setSwapMode((value) => !value)
                    setSwapTargetId(null)
                  }}
                  className={swapMode ? "bg-[#00ff87] font-black text-[#08120d] hover:bg-[#00e079]" : undefined}
                >
                  <RefreshCw className="size-4" aria-hidden="true" />
                  {t("builder.swapPlayer")}
                </Button>
              </div>
            </div>
          </div>

          {!complete ? (
            <div className="rounded-2xl border border-yellow-300/30 bg-yellow-300/10 p-4 text-sm font-bold text-yellow-100">
              {t("builder.incomplete", { count: selected.length, budget: budget.toFixed(1) })}
            </div>
          ) : null}

          <PitchView
            starters={pitchSquad.starters}
            bench={pitchSquad.bench}
            formation={formation}
            onPlayerSelect={swapMode ? (player) => setSwapTargetId(player.id) : undefined}
          />

          {swapMode ? (
            <div className="rounded-2xl border border-white/10 bg-[#151c29] p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <p className="text-[11px] font-black uppercase tracking-[0.14em] text-slate-400">
                  {target ? t("builder.alternatives", { player: target.webName }) : t("builder.tapPitch")}
                </p>
                {target ? (
                  <span className="tabular text-xs font-bold text-slate-300">
                    {t("builder.replacementBudget", { amount: (remaining + target.price).toFixed(1) })}
                  </span>
                ) : null}
              </div>

              {target && alternatives.length ? (
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                  {alternatives.map((player) => (
                    <button
                      key={player.id}
                      type="button"
                      onClick={() => replaceTarget(player)}
                      className="flex items-center gap-3 rounded-2xl border border-white/10 bg-black/20 p-3 text-left transition-colors hover:border-[#00ff87]/50"
                    >
                      <PlayerAvatar player={player} size="sm" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-black text-white">{player.webName}</span>
                        <span className="block truncate text-xs font-bold text-slate-400">
                          {player.teamShort} {MONEY}{player.price.toFixed(1)}m
                        </span>
                      </span>
                      <span className={cn("rounded-full px-2 py-1 text-xs font-black", scoreTone(player.recommendationScore))}>
                        {player.recommendationScore}
                      </span>
                    </button>
                  ))}
                </div>
              ) : target ? (
                <p className="rounded-xl bg-black/20 p-3 text-sm font-bold text-slate-300">
                  {t("builder.noReplacement")}
                </p>
              ) : null}
            </div>
          ) : null}
        </div>
      )}

      {step === "result" ? (
        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-white/10 bg-[#0f1520]/95 px-4 py-3 backdrop-blur">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
            <Button type="button" variant="outline" onClick={() => setStep("budget")}>
              {t("builder.editBudget")}
            </Button>
            <Button
              type="button"
              disabled={!complete || remaining < -0.05}
              onClick={onClose}
              className="h-10 bg-[#00ff87] px-5 font-black text-[#08120d] hover:bg-[#00e079]"
            >
              <Check className="size-4" aria-hidden="true" />
              {t("builder.accept")}
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  )
}

export function PlayerAssistantPage({ embedded = false }: { embedded?: boolean } = {}) {
  const [data, setData] = React.useState<PlayerAssistantData | null>(null)
  const [error, setError] = React.useState<string | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [captainMode, setCaptainMode] = React.useState<"current" | "next">("current")
  const [position, setPosition] = React.useState<"All" | AssistantPosition>("All")
  const [maxPrice, setMaxPrice] = React.useState(15)
  const [team, setTeam] = React.useState("All")
  const [sort, setSort] = React.useState<SortMode>("Best Value")
  const [query, setQuery] = React.useState("")
  const [comparison, setComparison] = React.useState<PlayerRecommendation[]>([])
  const [compareOpen, setCompareOpen] = React.useState(false)
  const [builderOpen, setBuilderOpen] = React.useState(false)
  const { t } = useLanguage()

  React.useEffect(() => {
    let alive = true

    async function load() {
      setLoading(true)
      setError(null)
      try {
        const response = await fetch("/api/player-assistant")
        const body = await response.json().catch(() => ({}))
        if (!response.ok) throw new Error(body.error ?? t("assistant.loadingError"))
        if (alive) setData(body)
      } catch (err) {
        if (alive) setError(err instanceof Error ? err.message : t("assistant.loadingError"))
      } finally {
        if (alive) setLoading(false)
      }
    }

    void load()
    return () => {
      alive = false
    }
  }, [t])

  const filtered = React.useMemo(() => {
    if (!data) return []
    const searched = query.trim().toLowerCase()

    return data.players
      .filter((player) => position === "All" || player.position === position)
      .filter((player) => player.price <= maxPrice)
      .filter((player) => team === "All" || player.teamShort === team)
      .filter((player) => !searched || player.webName.toLowerCase().includes(searched) || player.fullName.toLowerCase().includes(searched))
      .sort((a, b) => {
        if (sort === "Best Form") return b.form - a.form || b.recommendationScore - a.recommendationScore
        if (sort === "Easiest Fixtures") return a.fixtureDifficulty - b.fixtureDifficulty || b.recommendationScore - a.recommendationScore
        if (sort === "Most Points") return b.totalPoints - a.totalPoints || b.recommendationScore - a.recommendationScore
        return b.valueScore - a.valueScore || b.recommendationScore - a.recommendationScore
      })
      .slice(0, 60)
  }, [data, maxPrice, position, query, sort, team])

  function resetFilters() {
    setPosition("All")
    setMaxPrice(15)
    setTeam("All")
    setSort("Best Value")
    setQuery("")
  }

  function addComparison(player: PlayerRecommendation) {
    setComparison((current) => {
      if (current.some((item) => item.id === player.id)) return current
      return [...current, player].slice(-3)
    })
  }

  return (
    <TooltipProvider>
      <div className={cn("text-white", embedded ? "rounded-2xl border border-white/10 bg-[#111722] p-3 sm:p-5" : "min-h-dvh bg-[#111722]")}>
        <div className={cn("mx-auto flex w-full max-w-6xl flex-col gap-6", embedded ? "pb-4" : "px-4 py-5 pb-28 sm:px-6 sm:py-8")}>
          {data ? (
            <CaptainHero
              window={captainMode === "current" ? data.current : data.next}
              mode={captainMode}
              onModeChange={setCaptainMode}
            />
          ) : (
            <section className="rounded-3xl border border-white/10 bg-[#151c29] p-6">
              <div className="h-5 w-40 animate-pulse rounded bg-white/10" />
              <div className="mt-6 h-16 w-2/3 animate-pulse rounded-2xl bg-white/10" />
              <div className="mt-6 h-20 animate-pulse rounded-2xl bg-white/10" />
            </section>
          )}

          <section className="flex flex-col gap-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.16em] text-[#00ff87]">
                  <Gauge className="size-4" aria-hidden="true" />
                  {t("assistant.recommendationExplorer")}
                </p>
                <h2 className="mt-1 text-2xl font-black tracking-tight text-white">{t("assistant.findMove")}</h2>
              </div>
              <Button
                type="button"
                onClick={() => setBuilderOpen(true)}
                disabled={!data}
                className="h-11 bg-[#37003c] px-4 font-black text-white hover:bg-[#4d0055]"
              >
                <Sparkles className="size-4 text-[#00ff87]" aria-hidden="true" />
                {t("assistant.buildTeam")}
              </Button>
            </div>

            {data ? (
              <FilterBar
                data={data}
                position={position}
                setPosition={setPosition}
                maxPrice={maxPrice}
                setMaxPrice={setMaxPrice}
                team={team}
                setTeam={setTeam}
                sort={sort}
                setSort={setSort}
                query={query}
                setQuery={setQuery}
                onReset={resetFilters}
              />
            ) : null}

            {loading ? <SkeletonCards /> : null}

            {error ? (
              <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-5 text-sm font-bold text-red-100">
                <AlertTriangle className="mb-2 size-5 text-red-400" aria-hidden="true" />
                {error}
              </div>
            ) : null}

            {!loading && !error && data && filtered.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-[#151c29] p-8 text-center">
                <CircleDollarSign className="mx-auto size-9 text-[#00ff87]" aria-hidden="true" />
                <h3 className="mt-3 text-lg font-black text-white">{t("assistant.noPlayers")}</h3>
                <p className="mt-1 text-sm text-slate-400">{t("assistant.noPlayersHelp")}</p>
                <Button type="button" onClick={resetFilters} className="mt-4 bg-[#00ff87] font-black text-[#08120d] hover:bg-[#00e079]">
                  {t("assistant.resetFilters")}
                </Button>
              </div>
            ) : null}

            {!loading && !error && filtered.length ? (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {filtered.map((player) => (
                  <PlayerCard
                    key={player.id}
                    player={player}
                    selected={comparison.some((item) => item.id === player.id)}
                    onAdd={addComparison}
                  />
                ))}
              </div>
            ) : null}
          </section>
        </div>

        <button
          type="button"
          onClick={() => setBuilderOpen(true)}
          disabled={!data}
          className="fixed bottom-20 right-4 z-30 inline-flex size-14 items-center justify-center rounded-full bg-[#00ff87] text-[#08120d] shadow-xl shadow-[#00ff87]/20 transition-transform hover:scale-105 disabled:opacity-50 sm:hidden"
          aria-label={t("assistant.buildTeam")}
        >
          <Zap className="size-6" aria-hidden="true" />
        </button>

        <ComparisonTray
          players={comparison}
          open={compareOpen}
          setOpen={setCompareOpen}
          onRemove={(id) => setComparison((current) => current.filter((player) => player.id !== id))}
          embedded={embedded}
        />

        {builderOpen && data ? (
          <TeamBuilderPitchPanel
            players={data.players}
            recommendationList={filtered.length ? filtered : data.players}
            captainPick={(captainMode === "current" ? data.current : data.next).recommended}
            onClose={() => setBuilderOpen(false)}
          />
        ) : null}
      </div>
    </TooltipProvider>
  )
}

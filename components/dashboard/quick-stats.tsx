import { ArrowLeftRight, Bell, Layers, Repeat, Sparkles, Target, Users, Zap } from "lucide-react"
import type { LucideIcon } from "lucide-react"
import type { TeamSummary } from "@/lib/fpl-types"
import { cn } from "@/lib/utils"

const CHIP_ICONS: Record<string, LucideIcon> = {
  wildcard: Repeat,
  bboost: Layers,
  "3xc": Zap,
  freehit: Sparkles,
  manager: Users,
}

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  tone = "default",
}: {
  icon: LucideIcon
  label: string
  value: string
  sub?: string
  tone?: "default" | "alert"
}) {
  return (
    <div className="flex min-w-[9.5rem] flex-1 snap-start flex-col gap-2 rounded-2xl border border-border bg-card p-3.5">
      <span
        className={cn(
          "flex size-8 items-center justify-center rounded-lg",
          tone === "alert" ? "bg-destructive/12 text-destructive" : "bg-primary/12 text-primary",
        )}
      >
        <Icon className="size-4" aria-hidden="true" />
      </span>
      <div>
        <p className="text-[10px] font-bold tracking-[0.12em] text-muted-foreground uppercase">{label}</p>
        <p
          className={cn(
            "tabular text-xl leading-tight font-bold",
            tone === "alert" ? "text-destructive" : "text-foreground",
          )}
        >
          {value}
        </p>
        {sub ? <p className="truncate text-xs text-muted-foreground">{sub}</p> : null}
      </div>
    </div>
  )
}

export function QuickStats({ team }: { team: TeamSummary }) {
  const topLeague = team.leagues.find((l) => l.rank !== null)
  const highAlerts = team.alerts.filter((a) => a.severity === "high").length

  return (
    <section className="animate-rise flex flex-col gap-3">
      <h2 className="text-[11px] font-bold tracking-[0.14em] text-muted-foreground uppercase">This gameweek</h2>

      <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-4">
        <StatCard
          icon={ArrowLeftRight}
          label="Transfers"
          value={String(team.transfersMade)}
          sub={team.pointsHit > 0 ? `−${team.pointsHit} pts hit` : "No hit taken"}
        />
        <StatCard
          icon={Target}
          label="GW average"
          value={team.averagePoints !== null ? String(team.averagePoints) : "—"}
          sub={team.highestPoints !== null ? `Best: ${team.highestPoints} pts` : "Awaiting scores"}
        />
        <StatCard
          icon={Users}
          label="Top mini-league"
          value={topLeague?.rank ? topLeague.rank.toLocaleString("en-US") : "—"}
          sub={topLeague?.name ?? "No leagues joined"}
        />
        <StatCard
          icon={Bell}
          label="Squad alerts"
          value={String(team.alerts.length)}
          sub={highAlerts > 0 ? `${highAlerts} need attention` : "All clear"}
          tone={highAlerts > 0 ? "alert" : "default"}
        />
      </div>

      <div className="rounded-2xl border border-border bg-card p-3.5">
        <p className="mb-3 text-[10px] font-bold tracking-[0.12em] text-muted-foreground uppercase">Chips</p>
        <div className="flex flex-wrap gap-2">
          {team.chips.map((chip) => {
            const Icon = CHIP_ICONS[chip.name] ?? Sparkles
            return (
              <span
                key={chip.name}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs font-semibold",
                  chip.used
                    ? "border-border bg-muted text-muted-foreground line-through decoration-1"
                    : "border-primary/30 bg-primary/10 text-primary",
                )}
                title={chip.used && chip.usedInEvent ? `Used in GW${chip.usedInEvent}` : "Available"}
              >
                <Icon className="size-3.5" aria-hidden="true" />
                {chip.label}
              </span>
            )
          })}
        </div>
      </div>
    </section>
  )
}

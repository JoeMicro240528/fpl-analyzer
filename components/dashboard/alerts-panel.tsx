import { BadgePoundSterling, CalendarDays, CheckCircle2, Stethoscope } from "lucide-react"
import type { LucideIcon } from "lucide-react"
import type { SquadAlert } from "@/lib/fpl-types"
import { cn } from "@/lib/utils"

const ICONS: Record<SquadAlert["kind"], LucideIcon> = {
  injury: Stethoscope,
  price: BadgePoundSterling,
  fixture: CalendarDays,
  info: CheckCircle2,
}

const TONES: Record<SquadAlert["severity"], string> = {
  high: "bg-destructive/12 text-destructive",
  medium: "bg-accent text-accent-foreground",
  low: "bg-primary/12 text-primary",
}

export function AlertsPanel({ alerts }: { alerts: SquadAlert[] }) {
  return (
    <section className="animate-rise flex flex-col gap-3 rounded-2xl border border-border bg-card p-4">
      <h2 className="text-[11px] font-bold tracking-[0.14em] text-muted-foreground uppercase">Squad news</h2>

      {alerts.length === 0 ? (
        <div className="flex items-center gap-3 rounded-xl bg-muted px-3 py-4">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/12 text-primary">
            <CheckCircle2 className="size-4" aria-hidden="true" />
          </span>
          <p className="text-sm text-muted-foreground">
            No flags on your squad right now — everyone is fit and priced steady.
          </p>
        </div>
      ) : (
        <ul className="flex flex-col gap-2">
          {alerts.map((alert) => {
            const Icon = ICONS[alert.kind]
            return (
              <li key={alert.id} className="flex items-start gap-3 rounded-xl bg-muted/70 px-3 py-2.5">
                <span
                  className={cn("mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg", TONES[alert.severity])}
                >
                  <Icon className="size-3.5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm leading-snug font-semibold text-foreground">{alert.title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{alert.detail}</p>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

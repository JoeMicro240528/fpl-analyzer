"use client"

import { BadgePoundSterling, CalendarDays, CheckCircle2, Stethoscope } from "lucide-react"
import type { LucideIcon } from "lucide-react"
import type { SquadAlert } from "@/lib/fpl-types"
import { cn } from "@/lib/utils"
import { useLanguage } from "@/components/language-provider"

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

function translateAlert(alert: SquadAlert, t: any): SquadAlert {
  if (alert.kind === "injury") {
    const match = alert.title.match(/^(.*?) — (Injured|Doubtful|Suspended|Unavailable)$/)
    let title = alert.title
    if (match) {
      const [, name, status] = match
      title = t(`alert.injury.${status.toLowerCase()}`, { name })
    }
    
    let detail = alert.detail
    if (alert.detail === "Check the latest team news before the deadline.") {
      detail = t("alert.injury.checkNews")
    } else {
      const detailMatch = alert.detail.match(/^(\d+)% chance of playing the next round\.$/)
      if (detailMatch) {
        const [, chance] = detailMatch
        detail = t("alert.injury.chance", { chance })
      }
    }
    return { ...alert, title, detail }
  }
  
  if (alert.kind === "price") {
    const match = alert.title.match(/^(.*?) price (rose|fell) (\+|\-)£([\d\.]+)m$/)
    let title = alert.title
    if (match) {
      const [, name, direction, , diff] = match
      title = t(`alert.price.${direction}`, { name, diff })
    }
    
    const detailMatch = alert.detail.match(/^Now valued at £([\d\.]+)m and owned by ([\d\.]+)% of managers\.$/)
    let detail = alert.detail
    if (detailMatch) {
      const [, price, percent] = detailMatch
      detail = t("alert.price.detail", { price, percent })
    }
    return { ...alert, title, detail }
  }
  
  if (alert.kind === "fixture") { // In buildAlerts, it has kind: "fixture" for form alerts
    const match = alert.title.match(/^(.*?) is in hot form \(([\d\.]+)\)$/)
    let title = alert.title
    if (match) {
      const [, name, form] = match
      title = t("alert.form.title", { name, form })
    }
    
    const detailMatch = alert.detail.match(/^([\d\.]+) pts per game this season — a strong captain shout\.$/)
    let detail = alert.detail
    if (detailMatch) {
      const [, points] = detailMatch
      detail = t("alert.form.detail", { points })
    }
    return { ...alert, title, detail }
  }
  
  return alert
}

export function AlertsPanel({ alerts }: { alerts: SquadAlert[] }) {
  const { t } = useLanguage()
  const translatedAlerts = alerts.map((alert) => translateAlert(alert, t))

  return (
    <section className="animate-rise flex flex-col gap-3 rounded-2xl border border-border bg-card p-4">
      <h2 className="text-[11px] font-bold tracking-[0.14em] text-muted-foreground uppercase">{t("alerts.squadNews")}</h2>

      {translatedAlerts.length === 0 ? (
        <div className="flex items-center gap-3 rounded-xl bg-muted px-3 py-4">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/12 text-primary">
            <CheckCircle2 className="size-4" aria-hidden="true" />
          </span>
          <p className="text-sm text-muted-foreground">
            {t("alerts.noFlags")}
          </p>
        </div>
      ) : (
        <ul className="flex flex-col gap-2">
          {translatedAlerts.map((alert) => {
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

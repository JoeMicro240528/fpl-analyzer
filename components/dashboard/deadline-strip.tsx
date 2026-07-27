"use client"

import * as React from "react"
import { CalendarClock, Clock } from "lucide-react"
import { useLanguage } from "@/components/language-provider"
import { cn } from "@/lib/utils"

function diff(target: number) {
  const ms = Math.max(0, target - Date.now())
  return {
    ms,
    days: Math.floor(ms / 86_400_000),
    hours: Math.floor((ms % 86_400_000) / 3_600_000),
    minutes: Math.floor((ms % 3_600_000) / 60_000),
    seconds: Math.floor((ms % 60_000) / 1000),
  }
}

export function DeadlineStrip({
  deadline,
  label,
  gameweekLabel,
}: {
  deadline: string | null
  label: string
  gameweekLabel: string
}) {
  const { t } = useLanguage()
  const target = deadline ? new Date(deadline).getTime() : null
  const [time, setTime] = React.useState<ReturnType<typeof diff> | null>(null)

  React.useEffect(() => {
    if (!target) return
    setTime(diff(target))
    const interval = setInterval(() => setTime(diff(target)), 1000)
    return () => clearInterval(interval)
  }, [target])

  const urgent = time !== null && time.ms > 0 && time.ms < 86_400_000
  const passed = time !== null && time.ms === 0

  const units = time
    ? [
        { value: time.days, label: t("deadline.days") },
        { value: time.hours, label: t("deadline.hours") },
        { value: time.minutes, label: t("deadline.minutes") },
        { value: time.seconds, label: t("deadline.seconds") },
      ]
    : []

  const gwNumber = gameweekLabel.replace(/[^\d]/g, "")
  const resolvedGwLabel = gwNumber ? t("gameweek.label", { number: gwNumber }) : gameweekLabel

  return (
    <div
      className={cn(
        "flex flex-col gap-3 rounded-2xl border px-4 py-3 sm:flex-row sm:items-center sm:justify-between",
        urgent ? "border-destructive/40 bg-destructive/8" : "border-border bg-card",
      )}
    >
      <div className="flex min-w-0 items-center gap-2.5">
        <span
          className={cn(
            "flex size-9 shrink-0 items-center justify-center rounded-xl",
            urgent ? "animate-pulse-soft bg-destructive/15 text-destructive" : "bg-primary/12 text-primary",
          )}
        >
          {urgent ? (
            <Clock className="size-4" aria-hidden="true" />
          ) : (
            <CalendarClock className="size-4" aria-hidden="true" />
          )}
        </span>
        <div className="min-w-0">
          <p className="text-[11px] font-bold tracking-[0.12em] text-muted-foreground uppercase">
            {t("deadline.title", { gameweek: resolvedGwLabel })}
          </p>
          <p className={cn("truncate text-sm font-semibold", urgent ? "text-destructive" : "text-foreground")}>
            {passed ? t("deadline.passed") : label}
          </p>
        </div>
      </div>

      {time && !passed ? (
        <div className="flex shrink-0 items-center gap-1.5">
          {units.map((u) => (
            <div
              key={u.label}
              className={cn(
                "flex min-w-11 flex-col items-center rounded-xl px-2 py-1",
                urgent ? "bg-destructive/12" : "bg-secondary",
              )}
            >
              <span
                className={cn(
                  "tabular text-base leading-tight font-bold",
                  urgent ? "text-destructive" : "text-foreground",
                )}
              >
                {String(u.value).padStart(2, "0")}
              </span>
              <span className="text-[9px] font-medium tracking-wide text-muted-foreground uppercase">{u.label}</span>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  )
}

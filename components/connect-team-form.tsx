"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { ArrowRight, CircleAlert, HelpCircle, Loader2, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"

const RECENT_KEY = "fplid-recent-ids"
const SAMPLE_IDS = [
  { id: "1", label: "Team #1" },
  { id: "1234567", label: "Random manager" },
  { id: "314", label: "Pi FC" },
]

export function ConnectTeamForm() {
  const router = useRouter()
  const [value, setValue] = React.useState("")
  const [error, setError] = React.useState<string | null>(null)
  const [pending, setPending] = React.useState(false)
  const [recent, setRecent] = React.useState<string[]>([])

  React.useEffect(() => {
    try {
      const stored = window.localStorage.getItem(RECENT_KEY)
      if (stored) setRecent(JSON.parse(stored).slice(0, 4))
    } catch {
      // ignore
    }
  }, [])

  async function connect(rawId: string) {
    const id = rawId.trim()
    setError(null)

    if (!id) {
      setError("Enter your Team ID to continue.")
      return
    }
    if (!/^\d+$/.test(id)) {
      setError("Team IDs are numbers only — no letters or spaces.")
      return
    }

    setPending(true)
    try {
      const res = await fetch(`/api/team/${id}`)
      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        setError(body.error ?? "We couldn't find that team — double check the ID.")
        setPending(false)
        return
      }
      try {
        const next = [id, ...recent.filter((r) => r !== id)].slice(0, 4)
        window.localStorage.setItem(RECENT_KEY, JSON.stringify(next))
      } catch {
        // ignore
      }
      router.push(`/team/${id}`)
    } catch {
      setError("Network hiccup — please try again in a moment.")
      setPending(false)
    }
  }

  return (
    <div className="w-full">
      <form
        onSubmit={(e) => {
          e.preventDefault()
          void connect(value)
        }}
        className="flex flex-col gap-3"
        noValidate
      >
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="team-id" className="text-sm font-semibold text-foreground">
            Team ID
          </label>
          <Popover>
            <PopoverTrigger
              render={
                <button
                  type="button"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-primary"
                >
                  <HelpCircle className="size-3.5" aria-hidden="true" />
                  Where do I find it?
                </button>
              }
            />
            <PopoverContent className="w-72 text-sm" align="end">
              <p className="font-semibold text-foreground">It&apos;s in your FPL team URL</p>
              <p className="mt-1.5 leading-relaxed text-muted-foreground">
                Open the official site, go to <span className="font-medium text-foreground">Points</span>, and copy the
                number from the address bar.
              </p>
              <p className="mt-3 rounded-lg bg-muted px-2.5 py-2 font-mono text-[11px] leading-relaxed break-all text-muted-foreground">
                /entry/<span className="font-bold text-primary">1234567</span>/event/24
              </p>
            </PopoverContent>
          </Popover>
        </div>

        <div
          className={cn(
            "flex items-center gap-2 rounded-2xl border bg-card p-2 pl-3.5 shadow-sm transition-all focus-within:ring-[3px]",
            error
              ? "border-destructive/60 focus-within:ring-destructive/20"
              : "border-border focus-within:border-primary focus-within:ring-primary/20",
          )}
        >
          <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <input
            id="team-id"
            name="teamId"
            inputMode="numeric"
            autoComplete="off"
            placeholder="e.g. 1234567"
            value={value}
            onChange={(e) => {
              setValue(e.target.value.replace(/[^\d]/g, ""))
              if (error) setError(null)
            }}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "team-id-error" : undefined}
            className="tabular min-w-0 flex-1 bg-transparent text-base font-medium tracking-tight text-foreground outline-none placeholder:font-normal placeholder:text-muted-foreground/70 sm:text-lg"
          />
          <Button
            type="submit"
            disabled={pending}
            className="h-11 shrink-0 rounded-xl px-4 font-semibold sm:px-5"
          >
            {pending ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                <span className="hidden sm:inline">Connecting</span>
              </>
            ) : (
              <>
                Connect
                <ArrowRight className="size-4" aria-hidden="true" />
              </>
            )}
          </Button>
        </div>

        {error ? (
          <p
            id="team-id-error"
            role="alert"
            className="animate-rise flex items-start gap-1.5 text-sm font-medium text-destructive"
          >
            <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {error}
          </p>
        ) : null}
      </form>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          {recent.length ? "Recent" : "Try one"}
        </span>
        {(recent.length ? recent.map((id) => ({ id, label: `#${id}` })) : SAMPLE_IDS).map((sample) => (
          <button
            key={sample.id}
            type="button"
            disabled={pending}
            onClick={() => {
              setValue(sample.id)
              void connect(sample.id)
            }}
            className="tabular rounded-full border border-border bg-card px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary disabled:opacity-50"
          >
            {sample.id}
          </button>
        ))}
      </div>

      <p className="mt-6 text-sm text-muted-foreground">
        Don&apos;t have a team yet?{" "}
        <a
          href="https://fantasy.premierleague.com/"
          target="_blank"
          rel="noreferrer noopener"
          className="font-semibold text-foreground underline decoration-primary decoration-2 underline-offset-4 transition-colors hover:text-primary"
        >
          Create one on the official FPL site
        </a>
      </p>
    </div>
  )
}

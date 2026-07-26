"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { LogOut, RefreshCw, Search } from "lucide-react"
import { Logo } from "@/components/brand"
import { LanguageToggle } from "@/components/language-toggle"
import { useLanguage } from "@/components/language-provider"
import { ThemeToggle } from "@/components/theme-toggle"
import { Button } from "@/components/ui/button"

export function DashboardNav({ entryId }: { entryId: number }) {
  const router = useRouter()
  const { t } = useLanguage()
  const [query, setQuery] = React.useState("")
  const [refreshing, setRefreshing] = React.useState(false)

  function refresh() {
    setRefreshing(true)
    router.refresh()
    window.setTimeout(() => setRefreshing(false), 900)
  }

  return (
    <header className="sticky top-0 z-20 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-3 px-4 sm:px-6">
        <Logo showWordmark={false} className="sm:hidden" />
        <Logo className="hidden sm:inline-flex" />

        <form
          onSubmit={(e) => {
            e.preventDefault()
            const id = query.trim()
            if (/^\d+$/.test(id)) router.push(`/team/${id}`)
          }}
          className="ml-auto flex min-w-0 flex-1 items-center gap-2 sm:max-w-xs"
        >
          <div className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 focus-within:border-primary focus-within:ring-[3px] focus-within:ring-primary/20">
            <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <input
              value={query}
              inputMode="numeric"
              onChange={(e) => setQuery(e.target.value.replace(/[^\d]/g, ""))}
              placeholder={`#${entryId}`}
              aria-label={t("header.lookup")}
              className="tabular min-w-0 flex-1 bg-transparent text-sm font-medium text-foreground outline-none placeholder:text-muted-foreground"
            />
          </div>
        </form>

        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={refresh}
          aria-label={t("header.refresh")}
          className="size-9 rounded-xl"
        >
          <RefreshCw className={refreshing ? "size-4 animate-spin" : "size-4"} aria-hidden="true" />
        </Button>

        <ThemeToggle />
        <LanguageToggle />

        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => router.push("/")}
          aria-label={t("header.disconnect")}
          className="hidden size-9 rounded-xl sm:inline-flex"
        >
          <LogOut className="size-4" aria-hidden="true" />
        </Button>
      </div>
    </header>
  )
}

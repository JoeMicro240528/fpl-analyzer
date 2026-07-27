"use client"

import Link from "next/link"
import { SearchX } from "lucide-react"
import { Logo } from "@/components/brand"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/components/language-provider"

export default function TeamNotFound() {
  const { t } = useLanguage()
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-border/70">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center px-4 sm:px-6">
          <Logo />
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-4 px-6 py-16 text-center">
        <span className="flex size-14 items-center justify-center rounded-2xl bg-destructive/12 text-destructive">
          <SearchX className="size-6" aria-hidden="true" />
        </span>
        <h1 className="text-2xl font-bold tracking-tight text-balance">{t("team.notFound")}</h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {t("team.notFoundDesc")}{" "}
          <span className="font-mono text-xs font-semibold text-foreground">/entry/1234567/event/24</span>.
        </p>
        <Button render={<Link href="/">{t("team.tryAnotherTeamId")}</Link>} className="mt-2" />
      </main>
    </div>
  )
}

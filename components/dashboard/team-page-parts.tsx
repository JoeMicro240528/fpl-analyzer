"use client"

import Link from "next/link"
import { useLanguage } from "@/components/language-provider"
import { Button } from "@/components/ui/button"

export function TeamInvalidId() {
  const { t } = useLanguage()
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-2xl font-bold tracking-tight">{t("team.invalidId")}</h1>
      <p className="max-w-sm text-sm text-muted-foreground">{t("team.invalidIdDesc")}</p>
      <Button render={<Link href="/">{t("team.tryAnotherId")}</Link>} />
    </div>
  )
}

export function TeamFooter() {
  const { t } = useLanguage()
  return (
    <footer className="border-t border-border/70 py-5">
      <p className="mx-auto w-full max-w-6xl px-4 text-center text-xs text-muted-foreground sm:px-6 sm:text-left">
        {t("team.footerDisclaimer")}
      </p>
    </footer>
  )
}

"use client"

import { Globe2 } from "lucide-react"
import { useLanguage } from "@/components/language-provider"
import { cn } from "@/lib/utils"

export function LanguageToggle({ className }: { className?: string }) {
  const { language, toggleLanguage, t } = useLanguage()

  return (
    <button
      type="button"
      onClick={toggleLanguage}
      aria-label={t("lang.toggle")}
      className={cn(
        "inline-flex h-9 items-center gap-1.5 rounded-xl border border-border bg-card px-2.5 text-xs font-bold text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none",
        className,
      )}
    >
      <Globe2 className="size-4" aria-hidden="true" />
      <span className="tabular" dir="ltr">
        {language.toUpperCase()}
      </span>
    </button>
  )
}

"use client"

import * as React from "react"
import Image from "next/image"
import { Activity, ShieldCheck, Sparkles, TrendingUp, Trophy, Zap } from "lucide-react"
import { Logo } from "@/components/brand"
import { ConnectTeamForm } from "@/components/connect-team-form"
import { ThemeToggle } from "@/components/theme-toggle"
import { LanguageToggle } from "@/components/language-toggle"
import { useLanguage } from "@/components/language-provider"

export default function Page() {
  const { t } = useLanguage()

  const highlights = [
    {
      icon: Activity,
      title: t("home.feature1.title"),
      detail: t("home.feature1.desc"),
    },
    {
      icon: Trophy,
      title: t("home.feature2.title"),
      detail: t("home.feature2.desc"),
    },
    {
      icon: ShieldCheck,
      title: t("home.feature3.title"),
      detail: t("home.feature3.desc"),
    },
  ]

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-20 border-b border-border/70 bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Logo />
          <div className="flex items-center gap-2">
            <a
              href="https://fantasy.premierleague.com/"
              target="_blank"
              rel="noreferrer noopener"
              className="hidden text-sm font-medium text-muted-foreground transition-colors hover:text-foreground sm:block"
            >
              {t("home.officialSite")}
            </a>
            <ThemeToggle />
            <LanguageToggle />
          </div>
        </div>
      </header>

      <main className="relative flex flex-1 flex-col">
        {/* Ambient pitch backdrop */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          <Image
            src="/pitch-aerial.png"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover opacity-[0.07] dark:opacity-[0.13]"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background via-background/70 to-background" />
          <div className="absolute -top-32 left-1/2 size-[28rem] -translate-x-1/2 rounded-full bg-primary/12 blur-3xl" />
        </div>

        <div className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-10 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:py-20">
          {/* Copy */}
          <section className="animate-rise flex min-w-0 flex-col">
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-[11px] font-bold tracking-[0.14em] text-primary uppercase">
              <Zap className="size-3.5" aria-hidden="true" />
              {t("home.noLogin")}
            </span>

            <h1 className="mt-5 text-4xl leading-[1.05] font-bold tracking-tight text-balance sm:text-5xl lg:text-6xl">
              {t("home.title").split("{fplTeam}").map((part, index, arr) => (
                <React.Fragment key={index}>
                  {part}
                  {index < arr.length - 1 && <span className="text-primary">{t("home.fplTeam")}</span>}
                </React.Fragment>
              ))}
            </h1>

            <p className="mt-4 max-w-md text-base leading-relaxed text-pretty text-muted-foreground sm:text-lg">
              {t("home.subtitle")}
            </p>

            <ul className="mt-8 flex flex-col gap-3">
              {highlights.map((item) => (
                <li key={item.title} className="flex items-start gap-3">
                  <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/12 text-primary">
                    <item.icon className="size-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-foreground">{item.title}</p>
                    <p className="text-sm leading-relaxed text-muted-foreground">{item.detail}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          {/* Card */}
          <section className="animate-rise min-w-0 [animation-delay:120ms]">
            <div className="rounded-3xl border border-border bg-card p-5 shadow-xl shadow-foreground/5 sm:p-7">
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-primary/12 text-primary">
                  <Sparkles className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-lg font-bold tracking-tight text-foreground">{t("home.connectTeam")}</h2>
                  <p className="text-xs text-muted-foreground">{t("home.cardDesc")}</p>
                </div>
              </div>

              <div className="my-5 h-px bg-border" />

              <ConnectTeamForm />
            </div>

            <div className="mt-4 flex items-center justify-center gap-2 text-xs text-muted-foreground">
              <TrendingUp className="size-3.5 text-primary" aria-hidden="true" />
              {t("home.apiDisclaimer")}
            </div>
          </section>
        </div>
      </main>

      <footer className="border-t border-border/70 py-6">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-2 px-4 text-center text-xs text-muted-foreground sm:flex-row sm:justify-between sm:text-left sm:px-6">
          <p>{t("home.footerCopyright", { year: new Date().getFullYear() })}</p>
          <p>{t("home.footerTagline")}</p>
        </div>
      </footer>
    </div>
  )
}

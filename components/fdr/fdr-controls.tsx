"use client"

import * as React from "react"
import { Search, ArrowUpDown, LayoutGrid, CreditCard } from "lucide-react"
import { useLanguage } from "@/components/language-provider"
import { cn } from "@/lib/utils"

export type FdrMode = "overall" | "attack" | "defence"
export type SortOrder = "easiest" | "hardest"
export type LayoutView = "matrix" | "cards"

interface FdrControlsProps {
  horizon: number
  onHorizonChange: (h: number) => void
  mode: FdrMode
  onModeChange: (m: FdrMode) => void
  sortOrder: SortOrder
  onSortOrderChange: (s: SortOrder) => void
  searchQuery: string
  onSearchChange: (q: string) => void
  layoutView: LayoutView
  onLayoutViewChange: (v: LayoutView) => void
}

export function FdrControls({
  horizon,
  onHorizonChange,
  mode,
  onModeChange,
  sortOrder,
  onSortOrderChange,
  searchQuery,
  onSearchChange,
  layoutView,
  onLayoutViewChange,
}: FdrControlsProps) {
  const { t } = useLanguage()

  const horizons = [
    { value: 3, labelKey: "fdr.next3" },
    { value: 5, labelKey: "fdr.next5" },
    { value: 8, labelKey: "fdr.next8" },
  ]

  const modes: { value: FdrMode; labelKey: string }[] = [
    { value: "overall", labelKey: "fdr.modeOverall" },
    { value: "attack", labelKey: "fdr.modeAttack" },
    { value: "defence", labelKey: "fdr.modeDefence" },
  ]

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-[#151c29] p-4 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Horizon selector */}
        <div className="inline-flex rounded-xl border border-white/10 bg-[#0f1623] p-1">
          {horizons.map((h) => (
            <button
              key={h.value}
              type="button"
              onClick={() => onHorizonChange(h.value)}
              className={cn(
                "rounded-lg px-3 py-1.5 text-xs font-bold transition-all",
                horizon === h.value
                  ? "bg-[#37003c] text-white shadow-md shadow-[#37003c]/40"
                  : "text-slate-400 hover:text-white",
              )}
            >
              {t(h.labelKey as any)}
            </button>
          ))}
        </div>

        {/* Mode selector (Overall / Attack / Defence) */}
        <div className="inline-flex rounded-xl border border-white/10 bg-[#0f1623] p-1">
          {modes.map((m) => (
            <button
              key={m.value}
              type="button"
              onClick={() => onModeChange(m.value)}
              className={cn(
                "rounded-lg px-3 py-1.5 text-xs font-bold transition-all",
                mode === m.value
                  ? "bg-[#00ff87] text-[#0a111a] shadow-md shadow-[#00ff87]/20"
                  : "text-slate-400 hover:text-white",
              )}
            >
              {t(m.labelKey as any)}
            </button>
          ))}
        </div>

        {/* Layout View Toggle for Mobile/Tablet */}
        <div className="inline-flex rounded-xl border border-white/10 bg-[#0f1623] p-1 ms-auto sm:ms-0">
          <button
            type="button"
            onClick={() => onLayoutViewChange("matrix")}
            className={cn(
              "flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold transition-all",
              layoutView === "matrix" ? "bg-white/10 text-white" : "text-slate-400 hover:text-white",
            )}
            title={t("fdr.matrixView")}
          >
            <LayoutGrid className="size-3.5" />
            <span className="hidden md:inline">{t("fdr.matrixView")}</span>
          </button>
          <button
            type="button"
            onClick={() => onLayoutViewChange("cards")}
            className={cn(
              "flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold transition-all",
              layoutView === "cards" ? "bg-white/10 text-white" : "text-slate-400 hover:text-white",
            )}
            title={t("fdr.cardsView")}
          >
            <CreditCard className="size-3.5" />
            <span className="hidden md:inline">{t("fdr.cardsView")}</span>
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 border-t border-white/8 pt-3">
        {/* Search team */}
        <div className="relative flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-white/10 bg-[#0f1623] px-3 py-1.5">
          <Search className="size-4 shrink-0 text-slate-400" aria-hidden="true" />
          <input
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t("fdr.searchTeam")}
            className="w-full bg-transparent text-xs font-bold text-white outline-none placeholder:text-slate-500"
          />
        </div>

        {/* Sort order toggle */}
        <button
          type="button"
          onClick={() => onSortOrderChange(sortOrder === "easiest" ? "hardest" : "easiest")}
          className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#0f1623] px-3 py-1.5 text-xs font-bold text-slate-300 hover:text-white transition-colors"
        >
          <ArrowUpDown className="size-3.5 text-[#00ff87]" />
          <span>{sortOrder === "easiest" ? t("fdr.easiest") : t("fdr.hardest")}</span>
        </button>
      </div>
    </div>
  )
}

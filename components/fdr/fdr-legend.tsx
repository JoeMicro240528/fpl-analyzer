"use client"

import * as React from "react"
import { useLanguage } from "@/components/language-provider"

export const FDR_CELL_BG: Record<1 | 2 | 3 | 4 | 5, string> = {
  1: "bg-emerald-600/90 text-white border-emerald-400/40",
  2: "bg-green-500/80 text-[#0a111a] border-green-400/40",
  3: "bg-yellow-400/80 text-[#0a111a] border-yellow-300/40",
  4: "bg-orange-500/85 text-white border-orange-400/40",
  5: "bg-red-600/90 text-white border-red-400/40",
}

export function FdrLegend() {
  const { t } = useLanguage()

  const items: { level: 1 | 2 | 3 | 4 | 5; labelKey: string }[] = [
    { level: 1, labelKey: "fdr.diff1" },
    { level: 2, labelKey: "fdr.diff2" },
    { level: 3, labelKey: "fdr.diff3" },
    { level: 4, labelKey: "fdr.diff4" },
    { level: 5, labelKey: "fdr.diff5" },
  ]

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-white/10 bg-[#151c29] p-3 text-[11px] font-bold">
      <span className="text-slate-400 me-1">FDR Key:</span>
      {items.map((item) => (
        <div key={item.level} className="flex items-center gap-1.5 px-1.5 py-0.5 rounded-lg border border-white/5">
          <span className={`size-3 rounded-md shadow-sm border ${FDR_CELL_BG[item.level]}`} />
          <span className="text-slate-300">{item.level} — {t(item.labelKey as any)}</span>
        </div>
      ))}
      <div className="flex items-center gap-1.5 px-1.5 py-0.5 rounded-lg border border-white/5 ms-auto">
        <span className="size-3 rounded-md bg-[#101724] border border-dashed border-slate-600" />
        <span className="text-slate-400">{t("fdr.blankLabel")}</span>
      </div>
      <div className="flex items-center gap-1.5 px-1.5 py-0.5 rounded-lg border border-white/5">
        <span className="size-3 rounded-md bg-purple-600/80 border border-purple-400/40" />
        <span className="text-slate-300">{t("fdr.doubleLabel")}</span>
      </div>
    </div>
  )
}

"use client"

import { ChevronDown } from "lucide-react"
import { useLanguage } from "@/components/language-provider"
import { cn } from "@/lib/utils"

interface GameweekSelectorProps {
  currentGw: number
  selectedGw: number
  availableGws: number[]
  onSelect: (gw: number) => void
  deadline?: string | null
  deadlineLabel?: string
}

export function GameweekSelector({
  currentGw,
  selectedGw,
  availableGws,
  onSelect,
  deadline,
  deadlineLabel,
}: GameweekSelectorProps) {
  const { t } = useLanguage()
  const prevGw = currentGw - 1
  const nextGw = currentGw + 1

  const quickBtns = [
    { gw: prevGw, label: t("fixtures.prev"), available: availableGws.includes(prevGw) },
    { gw: currentGw, label: t("fixtures.current"), available: availableGws.includes(currentGw) },
    { gw: nextGw, label: t("fixtures.next"), available: availableGws.includes(nextGw) },
  ]

  const isUpcoming = selectedGw > currentGw

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        {/* Quick tabs */}
        <div className="inline-flex rounded-xl border border-white/10 bg-[#151c29] p-1">
          {quickBtns
            .filter((b) => b.available)
            .map((btn) => (
              <button
                key={btn.gw}
                type="button"
                onClick={() => onSelect(btn.gw)}
                className={cn(
                  "rounded-lg px-4 py-2 text-xs font-bold tracking-wide transition-all",
                  selectedGw === btn.gw
                    ? "bg-[#37003c] text-white shadow-lg shadow-[#37003c]/40"
                    : "text-slate-400 hover:text-white",
                )}
              >
                {btn.label}
              </button>
            ))}
        </div>

        {/* Dropdown for specific GW */}
        <div className="relative flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#151c29] px-3 py-2">
          <select
            value={selectedGw}
            onChange={(e) => onSelect(Number(e.target.value))}
            aria-label={t("fixtures.jumpTo")}
            className="appearance-none bg-transparent text-xs font-bold text-white outline-none cursor-pointer pr-5"
          >
            {availableGws.map((gw) => (
              <option key={gw} value={gw} className="bg-[#151c29]">
                GW{gw}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute end-2 top-1/2 -translate-y-1/2 size-3.5 text-slate-400" aria-hidden="true" />
        </div>
      </div>

      {/* Deadline chip for upcoming GWs */}
      {isUpcoming && deadlineLabel && (
        <p className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[#37003c]/40 bg-[#37003c]/20 px-3 py-1 text-[11px] font-bold text-purple-300">
          {t("fixtures.deadlineInfo", { deadline: deadlineLabel })}
        </p>
      )}
    </div>
  )
}

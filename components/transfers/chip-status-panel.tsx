"use client"

import * as React from "react"
import { Zap, CheckCircle2, Lock } from "lucide-react"
import type { Chip } from "@/lib/fpl-types"
import { useLanguage } from "@/components/language-provider"
import { cn } from "@/lib/utils"

interface ChipStatusPanelProps {
  chips: Chip[]
  simulatedChip: "none" | "wildcard" | "freehit"
  onToggleSimulatedChip: (chipName: "wildcard" | "freehit") => void
}

export function ChipStatusPanel({
  chips,
  simulatedChip,
  onToggleSimulatedChip,
}: ChipStatusPanelProps) {
  const { t } = useLanguage()

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-[#151c29] p-4 shadow-xl">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-xs font-black uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
          <Zap className="size-3.5 text-purple-400" aria-hidden="true" />
          {t("transfers.chipsTitle")}
        </h3>
        {simulatedChip !== "none" && (
          <span className="rounded-full bg-purple-500/20 border border-purple-500/30 px-2.5 py-0.5 text-[10px] font-black text-purple-300">
            {t("transfers.chipActive", {
              name: simulatedChip === "wildcard" ? "Wildcard" : "Free Hit",
            })}
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {chips.map((chip) => {
          const isWildcard = chip.name === "wildcard"
          const isFreeHit = chip.name === "freehit"
          const isChipActive =
            (isWildcard && simulatedChip === "wildcard") ||
            (isFreeHit && simulatedChip === "freehit")

          const canSimulate = (isWildcard || isFreeHit) && !chip.used

          return (
            <div
              key={chip.name}
              onClick={() => {
                if (canSimulate) {
                  onToggleSimulatedChip(chip.name as "wildcard" | "freehit")
                }
              }}
              className={cn(
                "flex items-center justify-between rounded-xl border p-3 transition-all",
                isChipActive
                  ? "border-purple-500/50 bg-purple-500/15 shadow-md shadow-purple-500/20 cursor-pointer"
                  : canSimulate
                  ? "border-white/10 bg-white/4 hover:bg-white/8 cursor-pointer"
                  : chip.used
                  ? "border-white/5 bg-white/2 opacity-60 cursor-not-allowed"
                  : "border-white/10 bg-white/4",
              )}
            >
              <div className="min-w-0">
                <p className="truncate text-xs font-black text-white">{chip.label}</p>
                <p className="text-[10px] font-bold text-slate-400">
                  {chip.used
                    ? chip.usedInEvent
                      ? `Used GW${chip.usedInEvent}`
                      : "Used"
                    : isChipActive
                    ? "Active"
                    : "Available"}
                </p>
              </div>

              {isChipActive ? (
                <CheckCircle2 className="size-4 shrink-0 text-purple-300" />
              ) : chip.used ? (
                <Lock className="size-3.5 shrink-0 text-slate-500" />
              ) : canSimulate ? (
                <span className="text-[9px] font-black text-purple-400 bg-purple-500/20 px-1.5 py-0.5 rounded">
                  Test
                </span>
              ) : null}
            </div>
          )
        })}
      </div>
    </div>
  )
}

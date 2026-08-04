"use client"

import * as React from "react"
import { ArrowLeftRight, Wallet, TrendingUp, AlertTriangle } from "lucide-react"
import { useLanguage } from "@/components/language-provider"
import { cn } from "@/lib/utils"

interface TransferStatusBarProps {
  freeTransfers: number
  pendingCount: number
  pointsCost: number
  teamValue: number
  bank: number
  activeChipName?: string | null
}

export function TransferStatusBar({
  freeTransfers,
  pendingCount,
  pointsCost,
  teamValue,
  bank,
  activeChipName,
}: TransferStatusBarProps) {
  const { t } = useLanguage()

  const isUnlimited = Boolean(activeChipName)
  const isHit = pointsCost > 0

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {/* Free Transfers Card */}
      <div className="flex items-center gap-3.5 rounded-2xl border border-white/10 bg-[#151c29] p-4 shadow-lg">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#37003c]/30 text-purple-300 border border-[#37003c]/40">
          <ArrowLeftRight className="size-5" aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
            {t("transfers.freeTransfers")}
          </p>
          <div className="flex items-baseline gap-2 mt-0.5">
            <span className="text-xl font-black text-white">
              {isUnlimited ? "∞" : freeTransfers}
            </span>
            <span className="text-xs font-bold text-slate-400">
              {isUnlimited
                ? t("transfers.chipActive", { name: activeChipName ?? "Chip" })
                : t("transfers.transfersMade", { used: pendingCount, free: freeTransfers })}
            </span>
          </div>
        </div>
      </div>

      {/* Points Cost Indicator */}
      <div
        className={cn(
          "flex items-center gap-3.5 rounded-2xl border p-4 shadow-lg transition-all",
          isHit
            ? "border-red-500/40 bg-red-500/10"
            : "border-emerald-500/30 bg-emerald-500/10",
        )}
      >
        <div
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-xl border",
            isHit
              ? "bg-red-500/20 text-red-300 border-red-500/40"
              : "bg-emerald-500/20 text-[#00ff87] border-emerald-500/30",
          )}
        >
          {isHit ? (
            <AlertTriangle className="size-5" aria-hidden="true" />
          ) : (
            <TrendingUp className="size-5" aria-hidden="true" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p
            className={cn(
              "text-[10px] font-black uppercase tracking-wider",
              isHit ? "text-red-300" : "text-emerald-400",
            )}
          >
            {t("transfers.pointsCost")}
          </p>
          <p
            className={cn(
              "text-lg font-black tracking-tight mt-0.5",
              isHit ? "text-red-300" : "text-[#00ff87]",
            )}
          >
            {isHit
              ? t("transfers.hitCost", { cost: pointsCost })
              : t("transfers.noHit")}
          </p>
        </div>
      </div>

      {/* Team Value Card */}
      <div className="flex items-center gap-3.5 rounded-2xl border border-white/10 bg-[#151c29] p-4 shadow-lg">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/5 text-slate-300 border border-white/10">
          <Wallet className="size-5" aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
            {t("transfers.teamValue")}
          </p>
          <p className="text-xl font-black text-white mt-0.5">
            £{teamValue.toFixed(1)}m
          </p>
        </div>
      </div>

      {/* Bank Balance Card */}
      <div className="flex items-center gap-3.5 rounded-2xl border border-white/10 bg-[#151c29] p-4 shadow-lg">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/5 text-[#00ff87] border border-white/10">
          <span className="text-sm font-black">£</span>
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
            {t("transfers.bank")}
          </p>
          <p className="text-xl font-black text-[#00ff87] mt-0.5">
            £{bank.toFixed(1)}m
          </p>
        </div>
      </div>
    </div>
  )
}

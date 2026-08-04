"use client"

import * as React from "react"
import { AlertTriangle, X } from "lucide-react"
import type { SimulatedSwap } from "@/lib/fpl-types"
import { useLanguage } from "@/components/language-provider"

interface ConfirmModalProps {
  swaps: SimulatedSwap[]
  pointsCost: number
  onConfirm: () => void
  onClose: () => void
}

export function ConfirmModal({ swaps, pointsCost, onConfirm, onClose }: ConfirmModalProps) {
  const { t } = useLanguage()

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="w-full max-w-md rounded-2xl border border-red-500/40 bg-[#0f1623] shadow-2xl p-5 flex flex-col gap-4 animate-rise">
        {/* Header */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-red-400">
            <span className="flex size-9 items-center justify-center rounded-xl bg-red-500/20 border border-red-500/30">
              <AlertTriangle className="size-5" />
            </span>
            <h3 className="text-base font-black text-white">{t("transfers.confirmModalTitle")}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:text-white transition-colors"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Warning Body */}
        <p className="text-xs font-semibold leading-relaxed text-slate-300">
          {t("transfers.confirmModalBody", { count: swaps.length, cost: pointsCost })}
        </p>

        {/* Swaps preview */}
        <div className="flex flex-col gap-1.5 rounded-xl border border-white/10 bg-white/4 p-3 max-h-40 overflow-y-auto">
          {swaps.map((swap, idx) => (
            <div key={idx} className="flex items-center justify-between text-xs font-bold text-slate-300">
              <span className="text-red-400 truncate">OUT: {swap.playerOut.webName}</span>
              <span className="text-slate-500 mx-1">➔</span>
              <span className="text-[#00ff87] truncate">IN: {swap.playerIn.webName}</span>
            </div>
          ))}
        </div>

        {/* CTAs */}
        <div className="flex items-center gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-xl border border-white/10 bg-white/5 py-2.5 text-xs font-bold text-slate-300 hover:bg-white/10 transition-colors"
          >
            {t("transfers.cancel")}
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm()
              onClose()
            }}
            className="flex-1 rounded-xl bg-red-600 py-2.5 text-xs font-black text-white hover:bg-red-500 transition-colors shadow-lg shadow-red-600/30"
          >
            {t("transfers.confirmModalCTA", { cost: pointsCost })}
          </button>
        </div>
      </div>
    </div>
  )
}

"use client"

import * as React from "react"
import { Download, Share, WifiOff, X, Sparkles } from "lucide-react"
import { useLanguage } from "@/components/language-provider"
import { cn } from "@/lib/utils"

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>
}

export function PwaProvider({ children }: { children: React.ReactNode }) {
  const { t } = useLanguage()
  const [isOffline, setIsOffline] = React.useState(false)
  const [deferredPrompt, setDeferredPrompt] = React.useState<BeforeInstallPromptEvent | null>(null)
  const [showInstallPrompt, setShowInstallPrompt] = React.useState(false)
  const [isIos, setIsIos] = React.useState(false)
  const [showIosTip, setShowIosTip] = React.useState(false)

  // 1. Service Worker registration & Online/Offline status listeners
  React.useEffect(() => {
    // Check initial online status
    if (typeof window !== "undefined") {
      setIsOffline(!navigator.onLine)

      const handleOnline = () => setIsOffline(false)
      const handleOffline = () => setIsOffline(true)

      window.addEventListener("online", handleOnline)
      window.addEventListener("offline", handleOffline)

      // Register SW
      if ("serviceWorker" in navigator) {
        navigator.serviceWorker
          .register("/sw.js")
          .then((reg) => {
            console.log("[PWA] Service Worker registered with scope:", reg.scope)
          })
          .catch((err) => {
            console.error("[PWA] Service Worker registration failed:", err)
          })
      }

      return () => {
        window.removeEventListener("online", handleOnline)
        window.removeEventListener("offline", handleOffline)
      }
    }
  }, [])

  // 2. Install prompt logic (Chrome / Edge / Android & iOS detection)
  React.useEffect(() => {
    if (typeof window === "undefined") return

    // Check if already installed (standalone mode)
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as any).standalone === true

    if (isStandalone) return

    // Check if user dismissed prompt in last 7 days
    const dismissedUntil = localStorage.getItem("fpl_pwa_dismissed_until")
    if (dismissedUntil && Date.now() < Number(dismissedUntil)) return

    // Listen for beforeinstallprompt
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault()
      const promptEvent = e as BeforeInstallPromptEvent
      setDeferredPrompt(promptEvent)
      setShowInstallPrompt(true)
    }

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt)

    // Check iOS Safari (no beforeinstallprompt support)
    const ua = window.navigator.userAgent
    const isIosDevice = /iphone|ipad|ipod/i.test(ua) && !/crios|fxios/i.test(ua)
    if (isIosDevice) {
      setIsIos(true)
      // Delay iOS tip display slightly so it doesn't pop up immediately on load
      const timer = setTimeout(() => {
        setShowIosTip(true)
      }, 3000)
      return () => clearTimeout(timer)
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt)
    }
  }, [])

  const handleInstallClick = async () => {
    if (!deferredPrompt) return
    await deferredPrompt.prompt()
    const { outcome } = await deferredPrompt.userChoice
    console.log(`[PWA] User response to install prompt: ${outcome}`)
    setDeferredPrompt(null)
    setShowInstallPrompt(false)
  }

  const handleDismiss = () => {
    setShowInstallPrompt(false)
    setShowIosTip(false)
    // Don't show again for 7 days
    const sevenDays = Date.now() + 7 * 24 * 60 * 60 * 1000
    localStorage.setItem("fpl_pwa_dismissed_until", String(sevenDays))
  }

  return (
    <>
      {children}

      {/* Offline Status Banner */}
      {isOffline && (
        <aside
          role="alert"
          aria-live="polite"
          className="fixed top-0 inset-x-0 z-50 flex items-center justify-center gap-2 bg-amber-500/90 text-slate-950 px-4 py-2 text-xs font-black backdrop-blur-md shadow-md animate-rise"
        >
          <WifiOff className="size-4 shrink-0" aria-hidden="true" />
          <span>{t("pwa.offlineBanner")}</span>
        </aside>
      )}

      {/* Chrome / Android Custom Install Banner */}
      {showInstallPrompt && (
        <aside
          role="dialog"
          aria-label="Install App"
          className="fixed bottom-20 lg:bottom-4 left-4 right-4 max-w-md mx-auto z-50 flex items-center justify-between gap-3 rounded-2xl border border-[#00ff87]/30 bg-[#0f1623]/95 p-4 text-white shadow-2xl backdrop-blur-xl animate-rise"
        >
          <div className="flex items-center gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#37003c] text-[#00ff87] border border-purple-500/30 shadow-inner">
              <Sparkles className="size-6" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h3 className="text-sm font-black text-white">{t("pwa.installTitle")}</h3>
              <p className="text-[11px] text-slate-400 line-clamp-1">{t("pwa.installDesc")}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleInstallClick}
              className="flex items-center gap-1.5 rounded-xl bg-[#00ff87] px-3 py-2 text-xs font-black text-[#0f1623] hover:bg-[#00e077] transition-all shadow-md active:scale-95"
            >
              <Download className="size-3.5" aria-hidden="true" />
              <span>{t("pwa.installApp")}</span>
            </button>
            <button
              type="button"
              onClick={handleDismiss}
              className="rounded-lg p-1 text-slate-400 hover:text-white transition-colors"
              aria-label="Dismiss install prompt"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>
        </aside>
      )}

      {/* iOS Safari Manual Install Tooltip Banner */}
      {showIosTip && isIos && (
        <aside
          role="dialog"
          aria-label="Install on iOS"
          className="fixed bottom-20 lg:bottom-4 left-4 right-4 max-w-md mx-auto z-50 flex flex-col gap-3 rounded-2xl border border-purple-500/30 bg-[#0f1623]/95 p-4 text-white shadow-2xl backdrop-blur-xl animate-rise"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#37003c] text-purple-300">
                <Share className="size-4" aria-hidden="true" />
              </span>
              <h3 className="text-xs font-black text-white">{t("pwa.iosGuideTitle")}</h3>
            </div>
            <button
              type="button"
              onClick={handleDismiss}
              className="rounded-lg p-1 text-slate-400 hover:text-white transition-colors"
              aria-label="Dismiss iOS guide"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed font-semibold">
            {t("pwa.iosGuideBody")}
          </p>
        </aside>
      )}
    </>
  )
}

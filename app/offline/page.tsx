import Link from "next/link"
import { WifiOff, RefreshCw } from "lucide-react"

export default function OfflinePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-6 text-center bg-[#0f1623] text-white">
      <div className="flex flex-col items-center gap-4 max-w-sm rounded-2xl border border-white/10 bg-[#151c29] p-8 shadow-2xl animate-rise">
        <span className="flex size-16 items-center justify-center rounded-2xl bg-purple-500/20 text-[#00ff87] border border-purple-500/30">
          <WifiOff className="size-8" aria-hidden="true" />
        </span>
        
        <div>
          <h1 className="text-xl font-black text-white">You're Offline</h1>
          <p className="mt-2 text-xs leading-relaxed text-slate-400">
            No internet connection detected. Please check your network and refresh to see the latest Fantasy Premier League stats.
          </p>
        </div>

        <Link
          href="/"
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#37003c] px-4 py-3 text-xs font-black text-white hover:bg-[#4a0050] transition-colors shadow-lg"
        >
          <RefreshCw className="size-4 text-[#00ff87]" />
          Retry Connection
        </Link>
      </div>
    </main>
  )
}

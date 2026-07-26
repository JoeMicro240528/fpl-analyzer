import Link from "next/link"
import { cn } from "@/lib/utils"

export function Logo({ className, showWordmark = true }: { className?: string; showWordmark?: boolean }) {
  return (
    <Link href="/" className={cn("group inline-flex items-center gap-2.5", className)} aria-label="FPL ID home">
      <span className="relative flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm transition-transform group-hover:scale-105">
        <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5" fill="none">
          <circle cx="12" cy="12" r="9.25" stroke="currentColor" strokeWidth="1.6" />
          <path
            d="M12 6.6l3.2 2.33-1.22 3.77h-3.96L8.8 8.93 12 6.6z"
            fill="currentColor"
          />
          <path
            d="M12 6.6V3.1M15.2 8.93l3.3-1.1M13.98 12.7l2.05 2.83M10.02 12.7l-2.05 2.83M8.8 8.93L5.5 7.83"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
      </span>
      {showWordmark ? (
        <span className="text-lg font-bold tracking-tight text-foreground">
          FPL<span className="text-primary"> ID</span>
        </span>
      ) : null}
    </Link>
  )
}

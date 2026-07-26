import { Suspense } from "react"
import Link from "next/link"
import { notFound } from "next/navigation"
import type { Metadata } from "next"
import { DashboardNav } from "@/components/dashboard/dashboard-nav"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { DashboardSkeleton } from "@/components/dashboard/dashboard-skeleton"
import { Button } from "@/components/ui/button"
import { getTeamSummary } from "@/lib/fpl"

export const revalidate = 60

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  return {
    title: `Team ${id} - FPL ID dashboard`,
    description: `Live Fantasy Premier League dashboard for team ${id}: rank, gameweek points, formation and squad alerts.`,
  }
}

async function TeamDashboard({ entryId }: { entryId: number }) {
  const team = await getTeamSummary(entryId)
  if (!team) notFound()

  return <DashboardShell team={team} />
}

export default async function TeamPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const entryId = Number(id)

  if (!Number.isInteger(entryId) || entryId <= 0) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
        <h1 className="text-2xl font-bold tracking-tight">That Team ID isn&apos;t valid</h1>
        <p className="max-w-sm text-sm text-muted-foreground">
          Team IDs are numbers only - grab yours from the FPL points page URL.
        </p>
        <Button render={<Link href="/">Try another ID</Link>} />
      </div>
    )
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <DashboardNav entryId={entryId} />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-5 sm:px-6 sm:py-8">
        <Suspense fallback={<DashboardSkeleton />}>
          <TeamDashboard entryId={entryId} />
        </Suspense>
      </main>
      <footer className="border-t border-border/70 py-5">
        <p className="mx-auto w-full max-w-6xl px-4 text-center text-xs text-muted-foreground sm:px-6 sm:text-left">
          Data from the official Fantasy Premier League API. FPL ID is an independent project.
        </p>
      </footer>
    </div>
  )
}

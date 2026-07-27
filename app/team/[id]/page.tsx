import { Suspense } from "react"
import { notFound } from "next/navigation"
import type { Metadata } from "next"
import { DashboardNav } from "@/components/dashboard/dashboard-nav"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { DashboardSkeleton } from "@/components/dashboard/dashboard-skeleton"
import { TeamInvalidId, TeamFooter } from "@/components/dashboard/team-page-parts"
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
    return <TeamInvalidId />
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <DashboardNav entryId={entryId} />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-5 sm:px-6 sm:py-8">
        <Suspense fallback={<DashboardSkeleton />}>
          <TeamDashboard entryId={entryId} />
        </Suspense>
      </main>
      <TeamFooter />
    </div>
  )
}

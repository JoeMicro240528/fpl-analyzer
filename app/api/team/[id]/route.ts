import { NextResponse } from "next/server"
import { getTeamSummary } from "@/lib/fpl"

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const entryId = Number(id)

  if (!Number.isInteger(entryId) || entryId <= 0) {
    return NextResponse.json({ error: "That doesn't look like a Team ID — it should be numbers only." }, { status: 400 })
  }

  let summary: Awaited<ReturnType<typeof getTeamSummary>>
  try {
    summary = await getTeamSummary(entryId)
  } catch (error) {
    console.error(`Failed to load FPL team ${entryId}`, error)
    return NextResponse.json(
      { error: "The FPL service is having trouble right now. Please try again in a moment." },
      { status: 502 },
    )
  }

  if (!summary) {
    return NextResponse.json(
      { error: "We couldn't find that team — double check the ID and try again." },
      { status: 404 },
    )
  }

  return NextResponse.json(summary)
}

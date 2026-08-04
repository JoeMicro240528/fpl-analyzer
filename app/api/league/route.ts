import { NextResponse } from "next/server"
import { getLeagueStandings } from "@/lib/fpl-leagues"

export const runtime = "nodejs"
export const revalidate = 60

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const idStr = searchParams.get("id")
  const pageStr = searchParams.get("page")
  const userEntryStr = searchParams.get("userEntry")

  const leagueId = idStr ? Number(idStr) : null
  const page = pageStr ? Number(pageStr) : 1
  const userEntryId = userEntryStr ? Number(userEntryStr) : undefined

  if (!leagueId || !Number.isInteger(leagueId) || leagueId <= 0) {
    return NextResponse.json({ error: "Invalid league ID parameter." }, { status: 400 })
  }

  try {
    const data = await getLeagueStandings(leagueId, page, userEntryId)
    if (!data) {
      return NextResponse.json({ error: "League standings are unavailable right now." }, { status: 503 })
    }
    return NextResponse.json(data, {
      headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120" },
    })
  } catch (error) {
    console.error("Failed to load league standings", error)
    return NextResponse.json({ error: "Could not load league standings data." }, { status: 502 })
  }
}

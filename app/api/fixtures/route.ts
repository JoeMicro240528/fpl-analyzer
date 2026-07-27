import { NextResponse } from "next/server"
import { getGameweekFixtures } from "@/lib/fpl-fixtures"

export const runtime = "nodejs"
export const revalidate = 60

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const gw = searchParams.get("gw")
  const gwId = gw ? Number(gw) : null

  if (!gwId || !Number.isInteger(gwId) || gwId < 1 || gwId > 38) {
    return NextResponse.json({ error: "Invalid gameweek parameter. Must be 1–38." }, { status: 400 })
  }

  const data = await getGameweekFixtures(gwId)
  if (!data) {
    return NextResponse.json({ error: "Could not load fixtures. The FPL API may be unavailable." }, { status: 503 })
  }

  return NextResponse.json(data, {
    headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120" },
  })
}

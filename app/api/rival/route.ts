import { NextResponse } from "next/server"
import { getRivalSquad } from "@/lib/fpl-leagues"

export const runtime = "nodejs"
export const revalidate = 60

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const entryStr = searchParams.get("entry")
  const gwStr = searchParams.get("gw")

  const rivalEntryId = entryStr ? Number(entryStr) : null
  const gw = gwStr ? Number(gwStr) : 1

  if (!rivalEntryId || !Number.isInteger(rivalEntryId) || rivalEntryId <= 0) {
    return NextResponse.json({ error: "Invalid rival entry parameter." }, { status: 400 })
  }

  try {
    const data = await getRivalSquad(rivalEntryId, gw, [])
    if (!data) {
      return NextResponse.json({ error: "Rival squad data is unavailable right now." }, { status: 503 })
    }
    return NextResponse.json(data, {
      headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120" },
    })
  } catch (error) {
    console.error("Failed to load rival squad", error)
    return NextResponse.json({ error: "Could not load rival squad data." }, { status: 502 })
  }
}

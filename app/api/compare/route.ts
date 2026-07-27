import { NextResponse } from "next/server"
import { getComparePlayers } from "@/lib/fpl"

export const revalidate = 120

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const raw = searchParams.get("ids") ?? ""
  const ids = raw
    .split(",")
    .map((part) => Number(part.trim()))
    .filter((id) => Number.isInteger(id) && id > 0)
    .slice(0, 3)

  if (!ids.length) {
    return NextResponse.json({ players: [], gameweekLabel: "Gameweek" })
  }

  try {
    const data = await getComparePlayers(ids)
    if (!data) {
      return NextResponse.json({ error: "Compare data is unavailable right now." }, { status: 503 })
    }
    return NextResponse.json(data)
  } catch (error) {
    console.error("Failed to load compare players", error)
    return NextResponse.json({ error: "Could not load player comparison data." }, { status: 502 })
  }
}

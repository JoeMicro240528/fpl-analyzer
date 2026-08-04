import { NextResponse } from "next/server"
import { getTransferHistory } from "@/lib/fpl-transfers"

export const runtime = "nodejs"
export const revalidate = 60

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const teamId = searchParams.get("teamId")
  const id = teamId ? Number(teamId) : null

  if (!id || !Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "Invalid teamId parameter." }, { status: 400 })
  }

  try {
    const data = await getTransferHistory(id)
    if (!data) {
      return NextResponse.json({ error: "Transfer history is unavailable right now." }, { status: 503 })
    }
    return NextResponse.json(data, {
      headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120" },
    })
  } catch (error) {
    console.error("Failed to load transfer history", error)
    return NextResponse.json({ error: "Could not load transfer history data." }, { status: 502 })
  }
}

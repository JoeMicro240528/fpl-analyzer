import { NextResponse } from "next/server"
import { getFdrAnalysis } from "@/lib/fpl-fdr"

export const runtime = "nodejs"
export const revalidate = 120

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const start = searchParams.get("start")
  const horizon = searchParams.get("horizon")

  const startGw = start ? Number(start) : undefined
  const horizonVal = horizon ? Number(horizon) : 5

  try {
    const data = await getFdrAnalysis(startGw, horizonVal)
    if (!data) {
      return NextResponse.json({ error: "FDR data is unavailable right now." }, { status: 503 })
    }
    return NextResponse.json(data, {
      headers: { "Cache-Control": "public, s-maxage=120, stale-while-revalidate=300" },
    })
  } catch (error) {
    console.error("Failed to load FDR analysis", error)
    return NextResponse.json({ error: "Could not load FDR data." }, { status: 502 })
  }
}

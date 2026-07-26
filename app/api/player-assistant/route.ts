import { NextResponse } from "next/server"
import { getPlayerAssistantData } from "@/lib/fpl"

export const revalidate = 600

export async function GET() {
  const data = await getPlayerAssistantData()

  if (!data) {
    return NextResponse.json(
      { error: "Player Assistant data is unavailable right now. Try again shortly." },
      { status: 503 },
    )
  }

  return NextResponse.json(data)
}

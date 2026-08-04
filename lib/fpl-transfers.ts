import type { TransferHistoryData, TransferHistoryItem } from "./fpl-types"

const BASE = "https://fantasy.premierleague.com/api"
const FPL_TIMEOUT_MS = 10_000

async function fplFetch<T>(path: string, revalidate = 120): Promise<T | null> {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), FPL_TIMEOUT_MS)
  try {
    const res = await fetch(`${BASE}/${path}`, {
      signal: controller.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122 Safari/537.36",
        Accept: "application/json",
      },
      next: { revalidate },
    })
    if (!res.ok) return null
    return (await res.json()) as T
  } catch {
    return null
  } finally {
    clearTimeout(timeout)
  }
}

/* eslint-disable @typescript-eslint/no-explicit-any */

function photoUrl(code: number | null | undefined): string {
  if (!code) return ""
  return `https://resources.premierleague.com/premierleague/photos/players/110x140/p${code}.png`
}

export async function getTransferHistory(entryId: number): Promise<TransferHistoryData | null> {
  const [rawTransfers, historyData, bootstrap] = await Promise.all([
    fplFetch<any[]>(`entry/${entryId}/transfers/`, 120),
    fplFetch<any>(`entry/${entryId}/history/`, 120),
    fplFetch<any>("bootstrap-static/", 600),
  ])

  if (!rawTransfers || !bootstrap) return null

  const elementsById = new Map<number, any>()
  for (const el of bootstrap.elements ?? []) elementsById.set(el.id, el)

  const items: TransferHistoryItem[] = rawTransfers.map((item) => {
    const elIn = elementsById.get(item.element_in)
    const elOut = elementsById.get(item.element_out)

    return {
      event: item.event,
      time: item.time,
      elementInId: item.element_in,
      elementInName: elIn?.web_name ?? `Player ${item.element_in}`,
      elementInPhoto: photoUrl(elIn?.code),
      elementInCost: (item.element_in_cost ?? 0) / 10,
      elementOutId: item.element_out,
      elementOutName: elOut?.web_name ?? `Player ${item.element_out}`,
      elementOutPhoto: photoUrl(elOut?.code),
      elementOutCost: (item.element_out_cost ?? 0) / 10,
    }
  })

  // Calculate total points hit cost spent on transfers this season
  const currentHistory: any[] = historyData?.current ?? []
  const totalPointsCost = currentHistory.reduce((sum, h) => sum + (h.event_transfers_cost ?? 0), 0)

  return {
    history: items,
    totalTransfers: items.length,
    totalPointsCost,
  }
}

"use client"

import * as React from "react"
import { ArrowUp, ArrowDown, Minus, Swords, UserCheck } from "lucide-react"
import type { LeagueStandingMember, LeagueStandingsData } from "@/lib/fpl-types"
import { useLanguage } from "@/components/language-provider"
import { cn } from "@/lib/utils"

interface LeagueStandingsTableProps {
  data: LeagueStandingsData
  onSelectMemberForCompare: (member: LeagueStandingMember) => void
}

export function LeagueStandingsTable({
  data,
  onSelectMemberForCompare,
}: LeagueStandingsTableProps) {
  const { t } = useLanguage()
  const userRowRef = React.useRef<HTMLTableRowElement>(null)

  const handleJumpToUser = () => {
    userRowRef.current?.scrollIntoView({ behavior: "smooth", block: "center" })
  }

  const hasUserMember = data.members.some((m) => m.isCurrentUser)

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-[#151c29] p-4 shadow-2xl">
      {/* Header Bar */}
      <div className="flex items-center justify-between gap-3 border-b border-white/8 pb-3">
        <div>
          <h3 className="text-sm font-black text-white">{data.leagueName}</h3>
          <p className="text-[10px] font-bold text-slate-400">
            {data.members.length} member{data.members.length > 1 ? "s" : ""}
          </p>
        </div>

        {hasUserMember && (
          <button
            type="button"
            onClick={handleJumpToUser}
            className="flex items-center gap-1.5 rounded-xl border border-purple-500/30 bg-purple-500/15 px-3 py-1.5 text-xs font-bold text-purple-300 hover:bg-purple-500/25 transition-colors shadow-sm ms-auto"
          >
            <UserCheck className="size-3.5" />
            <span>{t("miniLeague.jumpToMyRank")}</span>
          </button>
        )}
      </div>

      {/* Standings Table Container */}
      <div className="overflow-x-auto max-h-[460px]">
        <table className="w-full text-start border-collapse">
          <thead>
            <tr className="border-b border-white/10 bg-white/4 text-[10px] font-black text-slate-400 uppercase tracking-wider sticky top-0 z-10">
              <th className="px-3 py-2.5 text-start">{t("miniLeague.rank")}</th>
              <th className="px-3 py-2.5 text-start">{t("miniLeague.manager")}</th>
              <th className="px-3 py-2.5 text-end">{t("miniLeague.gwPts")}</th>
              <th className="px-3 py-2.5 text-end">{t("miniLeague.totPts")}</th>
              <th className="px-3 py-2.5 text-center">Compare</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 text-xs font-bold">
            {data.members.map((member) => {
              const isUser = member.isCurrentUser
              const delta = member.rankDelta

              return (
                <tr
                  key={member.entry}
                  ref={isUser ? userRowRef : undefined}
                  onClick={() => !isUser && onSelectMemberForCompare(member)}
                  className={cn(
                    "transition-all cursor-pointer",
                    isUser
                      ? "bg-[#37003c]/30 border-s-4 border-s-purple-400"
                      : "hover:bg-white/4",
                  )}
                >
                  {/* Rank & Movement */}
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-1.5">
                      <span className="tabular font-black text-white text-sm w-6">
                        #{member.rank}
                      </span>
                      {delta !== null && delta !== 0 ? (
                        <span
                          className={cn(
                            "flex items-center text-[10px] font-black px-1 rounded",
                            delta > 0
                              ? "bg-emerald-500/20 text-[#00ff87]"
                              : "bg-red-500/20 text-red-400",
                          )}
                        >
                          {delta > 0 ? (
                            <ArrowUp className="size-2.5 me-0.5" />
                          ) : (
                            <ArrowDown className="size-2.5 me-0.5" />
                          )}
                          {Math.abs(delta)}
                        </span>
                      ) : (
                        <Minus className="size-3 text-slate-500" />
                      )}
                    </div>
                  </td>

                  {/* Team & Manager */}
                  <td className="px-3 py-3 min-w-[140px]">
                    <div className="flex flex-col min-w-0">
                      <span className={cn("truncate font-black", isUser ? "text-purple-200" : "text-white")}>
                        {member.entryName}
                      </span>
                      <span className="truncate text-[10px] text-slate-400 font-semibold">
                        {member.playerName}
                      </span>
                    </div>
                  </td>

                  {/* GW Points */}
                  <td className="px-3 py-3 text-end tabular font-bold text-slate-300">
                    {member.eventTotal}
                  </td>

                  {/* Total Points */}
                  <td className="px-3 py-3 text-end tabular font-black text-[#00ff87]">
                    {member.total}
                  </td>

                  {/* Action */}
                  <td className="px-3 py-3 text-center">
                    {!isUser ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          onSelectMemberForCompare(member)
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] font-bold text-slate-300 hover:border-purple-500/40 hover:text-purple-300 hover:bg-purple-500/15 transition-all"
                      >
                        <Swords className="size-3 text-purple-400" />
                        <span>{t("miniLeague.compareRival")}</span>
                      </button>
                    ) : (
                      <span className="text-[10px] font-bold text-purple-300 bg-purple-500/20 px-2 py-0.5 rounded">
                        You
                      </span>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

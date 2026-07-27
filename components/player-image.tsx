"use client"

import * as React from "react"
import {
  GENERIC_JERSEY_PATH,
  getTeamJerseyPath,
} from "@/lib/team-jersey-assets"
import { cn } from "@/lib/utils"

export type PlayerImageSize = "sm" | "md" | "lg" | "fill"

const SIZE_CLASS: Record<Exclude<PlayerImageSize, "fill">, string> = {
  sm: "size-10",
  md: "size-14",
  lg: "size-20",
}

type ImageSource = "photo" | "team" | "generic"

function resolveSrc(
  source: ImageSource,
  photoUrl: string,
  teamShortName: string,
): string {
  if (source === "photo") return photoUrl.trim()
  if (source === "team") {
    const path = getTeamJerseyPath(teamShortName)
    return path ?? GENERIC_JERSEY_PATH
  }
  return GENERIC_JERSEY_PATH
}

function initialSource(photoUrl: string, teamShortName: string): ImageSource {
  if (photoUrl.trim()) return "photo"
  if (getTeamJerseyPath(teamShortName)) return "team"
  return "generic"
}

function nextSource(current: ImageSource, teamShortName: string): ImageSource {
  if (current === "photo") {
    return getTeamJerseyPath(teamShortName) ? "team" : "generic"
  }
  if (current === "team") return "generic"
  return "generic"
}

export type PlayerImageProps = {
  photoUrl: string
  teamShortName: string
  playerName: string
  size?: PlayerImageSize
  className?: string
  priority?: boolean
}

export function PlayerImage({
  photoUrl,
  teamShortName,
  playerName,
  size = "md",
  className,
  priority = false,
}: PlayerImageProps) {
  const [source, setSource] = React.useState<ImageSource>(() =>
    initialSource(photoUrl, teamShortName),
  )

  React.useEffect(() => {
    setSource(initialSource(photoUrl, teamShortName))
  }, [photoUrl, teamShortName])

  const src = resolveSrc(source, photoUrl, teamShortName)
  const isPhoto = source === "photo"

  const handleError = React.useCallback(() => {
    setSource((current) => {
      if (current === "generic") return current
      return nextSource(current, teamShortName)
    })
  }, [teamShortName])

  return (
    <div
      className={cn(
        "relative shrink-0 overflow-hidden bg-secondary",
        size === "fill" ? "size-full" : SIZE_CLASS[size],
        className,
      )}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        key={`${source}-${src}`}
        src={src}
        alt={playerName}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        onError={handleError}
        className={cn(
          "absolute inset-0 size-full transition-opacity duration-200",
          isPhoto ? "object-cover object-top" : "object-contain p-[18%]",
          !isPhoto && "bg-muted/60",
        )}
      />
    </div>
  )
}

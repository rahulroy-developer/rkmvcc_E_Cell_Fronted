"use client"

import * as React from "react"
import { cva } from "class-variance-authority"
import { Flame } from "lucide-react"

import { cn } from "@/lib/utils"

const streakBadgeVariants = cva(
  "inline-flex items-center justify-center transition-all",
  {
    variants: {
      size: {
        capsule: "flex-row gap-1 px-2 py-0.5 rounded-full border border-amber-500/30 bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-amber-500/15 shadow-sm text-card-foreground shrink-0 whitespace-nowrap",
        sm: "flex-col rounded-2xl sm:rounded-3xl border border-border/60 bg-card text-center text-card-foreground w-20 sm:w-28 gap-1 sm:gap-1.5 p-2 sm:p-3",
        default: "flex-col rounded-3xl border border-border/60 bg-card text-center text-card-foreground w-40 gap-2.5 p-5",
        lg: "flex-col rounded-3xl border border-border/60 bg-card text-center text-card-foreground w-52 gap-3 p-6",
      },
    },
    defaultVariants: {
      size: "default",
    },
  }
)

const StreakBadge = React.forwardRef(
  (
    { className, size, length, frequency = "daily", subtitle, icon, ...props },
    ref
  ) => {
    const streakLength = length ?? 0

    const frequencyLabel = {
      daily: "day",
      weekly: "week",
      monthly: "month",
    }[frequency]

    const pluralLabel =
      streakLength === 1 ? frequencyLabel : `${frequencyLabel}s`

    const isCapsule = size === "capsule"

    const iconSize = {
      capsule: "h-3.5 w-3.5 text-amber-500 fill-amber-500/30",
      sm: "h-7 w-7 sm:h-10 sm:w-10 text-primary",
      default: "h-16 w-16 text-primary",
      lg: "h-20 w-20 text-primary",
    }[size ?? "default"]

    const valueSize = {
      capsule: "text-xs font-bold text-foreground",
      sm: "text-lg sm:text-2xl font-semibold",
      default: "text-5xl font-semibold",
      lg: "text-6xl font-semibold",
    }[size ?? "default"]

    const subtitleSize = {
      capsule: "text-[10px] font-semibold text-amber-400 uppercase tracking-wider",
      sm: "text-[10px] sm:text-xs text-muted-foreground",
      default: "text-sm text-muted-foreground",
      lg: "text-base text-muted-foreground",
    }[size ?? "default"]

    const subtitleText = subtitle ?? "streak"
    const valueUnit = pluralLabel

    // Build accessible label
    const ariaLabel = `${streakLength} ${pluralLabel} streak`

    return (
      <div
        ref={ref}
        role="status"
        aria-label={ariaLabel}
        className={cn(streakBadgeVariants({ size }), className)}
        {...props}
      >
        {icon ?? (
          <Flame
            className={cn(iconSize, isCapsule ? "text-amber-500 fill-amber-500/30 shrink-0 animate-pulse" : "text-primary shrink-0")}
            aria-hidden="true"
          />
        )}
        <div className={cn(isCapsule ? "flex items-center gap-0.5 whitespace-nowrap" : "contents")}>
          <span
            className={cn("font-bold tracking-tight", valueSize)}
            aria-hidden="true"
          >
            {streakLength}
            <span className={cn(isCapsule ? "text-amber-400 font-mono text-[11px] ml-0.5" : "text-muted-foreground ml-2 font-medium")}>
              {isCapsule ? "d" : valueUnit}
            </span>
          </span>
          {!isCapsule && (
            <span
              className={cn("text-muted-foreground font-normal", subtitleSize)}
              aria-hidden="true"
            >
              {subtitleText}
            </span>
          )}
        </div>
      </div>
    )
  }
)
StreakBadge.displayName = "StreakBadge"

export { StreakBadge, streakBadgeVariants }

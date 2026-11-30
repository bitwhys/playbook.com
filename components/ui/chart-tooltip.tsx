"use client"

import { useEffect, useRef } from "react"
import type { TooltipContentProps } from "recharts"
import { cn } from "tailwind-variants"
import {
  type AvailableChartColorsKeys,
  type ChartDatum,
  getColorClassName,
  isChartDatum,
} from "@/lib/chart-utils"

type TooltipItem = {
  category: string
  value: number
  index: unknown
  color: AvailableChartColorsKeys
  type?: string
  payload: ChartDatum
}

export type TooltipProps = {
  active: boolean | undefined
  label: string | undefined
  payload: TooltipItem[]
}

export function normalizeChartTooltip(
  { active, label, payload }: TooltipContentProps,
  index: string,
  colors: ReadonlyMap<string, AvailableChartColorsKeys>,
): TooltipProps {
  const entries: TooltipItem[] = []
  const seen = new Set<string>()

  for (const item of payload ?? []) {
    const category = typeof item.dataKey === "string" ? item.dataKey : item.name
    const row: unknown = item.payload

    if (
      item.type === "none" ||
      typeof category !== "string" ||
      !colors.has(category) ||
      seen.has(category) ||
      typeof item.value !== "number" ||
      !Number.isFinite(item.value) ||
      !isChartDatum(row)
    ) {
      continue
    }

    seen.add(category)
    entries.push({
      category,
      value: item.value,
      index: row[index],
      color: colors.get(category) ?? "gray",
      type: item.type,
      payload: row,
    })
  }

  return {
    active,
    label: label == null ? undefined : String(label),
    payload: entries,
  }
}

export function ChartTooltip({
  active,
  className,
  label,
  payload,
  valueFormatter,
  xValueFormatter,
}: TooltipProps & {
  className?: string
  valueFormatter: (value: number) => string
  xValueFormatter?: (value: string) => string
}) {
  if (!active || payload.length === 0) return null

  return (
    <div
      className={cn(
        "rounded-md border border-line bg-surface-raised text-sm text-ink shadow-md",
        className,
      )}
    >
      {label !== undefined && (
        <p className="border-b border-line px-4 py-2 font-medium">
          {xValueFormatter?.(label) ?? label}
        </p>
      )}
      <dl className="space-y-1 px-4 py-2">
        {payload.map(({ category, color, value }) => (
          <div
            className="flex items-center justify-between gap-6"
            key={category}
          >
            <dt className="flex items-center gap-2 whitespace-nowrap text-ink-muted">
              <span
                aria-hidden
                className={cn(
                  "h-[3px] w-3.5 shrink-0 rounded-full",
                  getColorClassName(color, "bg"),
                )}
              />
              {category}
            </dt>
            <dd className="font-medium tabular-nums">
              {valueFormatter(value)}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

export function ChartTooltipObserver({
  tooltip,
  onChange,
}: {
  tooltip: TooltipProps
  onChange?: (tooltip: TooltipProps) => void
}) {
  const previous = useRef<{
    active: TooltipProps["active"]
    label: TooltipProps["label"]
  } | null>(null)

  useEffect(() => {
    if (!onChange) return
    const { active, label } = tooltip
    if (
      previous.current?.active === active &&
      previous.current?.label === label
    )
      return

    previous.current = { active, label }
    onChange(tooltip)
  }, [onChange, tooltip])

  return null
}

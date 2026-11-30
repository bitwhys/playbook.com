"use client"

// Adapted from the Tremor AreaChart and BarChart legends.
import { CaretLeftIcon, CaretRightIcon, XIcon } from "@phosphor-icons/react"
import { useEffect, useRef, useState } from "react"
import type { LegendPayload } from "recharts"
import { cn } from "tailwind-variants"
import {
  type AvailableChartColorsKeys,
  getColorClassName,
} from "@/lib/chart-utils"
import { focusRing } from "./control-styles"

type ChartLegendProps = {
  activeLegend?: string
  categoryColors: ReadonlyMap<string, AvailableChartColorsKeys>
  enableLegendSlider: boolean
  legendPosition: "left" | "center" | "right"
  marker: "line" | "square"
  onSelectCategory?: (category: string) => void
  payload?: readonly LegendPayload[]
  setLegendHeight: (height: number) => void
  showCloseIcon?: boolean
  yAxisWidth: number
}

export function ChartLegend({
  activeLegend,
  categoryColors,
  enableLegendSlider,
  legendPosition,
  marker,
  onSelectCategory,
  payload,
  setLegendHeight,
  showCloseIcon,
  yAxisWidth,
}: ChartLegendProps) {
  const root = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLOListElement>(null)
  const [availableScroll, setAvailableScroll] = useState({
    left: false,
    right: false,
  })
  const categories = [
    ...new Set(
      (payload ?? []).flatMap(({ value, type }) =>
        value && type !== "none" && categoryColors.has(value) ? [value] : [],
      ),
    ),
  ]

  function updateScroll() {
    const element = list.current
    if (!element) return
    const left = element.scrollLeft > 1
    const right =
      element.scrollWidth - element.clientWidth - element.scrollLeft > 1

    setAvailableScroll(current =>
      current.left === left && current.right === right
        ? current
        : { left, right },
    )
  }

  useEffect(() => {
    const element = root.current
    const legendList = list.current
    if (!element || !legendList) return

    const observer = new ResizeObserver(() => {
      setLegendHeight(element.clientHeight + 15)
      updateScroll()
    })

    observer.observe(element)
    observer.observe(legendList)
    return () => observer.disconnect()
  }, [setLegendHeight, categories.length])

  return (
    <div
      className="flex min-w-0 items-start gap-1"
      ref={root}
      style={{
        paddingInlineStart:
          legendPosition === "left" ? Math.max(0, yAxisWidth - 8) : 0,
      }}
    >
      <ol
        aria-label="Chart series"
        className={cn(
          "flex min-w-0 list-none items-center gap-1",
          legendPosition === "center" && "mx-auto",
          legendPosition === "right" && "ms-auto",
          enableLegendSlider ? "overflow-x-auto scrollbar-none" : "flex-wrap",
        )}
        onScroll={updateScroll}
        ref={list}
      >
        {categories.map(category => {
          const selected = activeLegend === category
          const content = (
            <>
              <span
                aria-hidden
                className={cn(
                  "shrink-0 rounded-xs",
                  marker === "line" ? "h-[3px] w-3.5" : "size-2",
                  getColorClassName(categoryColors.get(category), "bg"),
                )}
              />
              {category}
              {showCloseIcon && selected && (
                <XIcon aria-hidden className="size-3.5" />
              )}
            </>
          )
          const itemClassName = cn(
            "inline-flex items-center gap-1.5 whitespace-nowrap rounded-sm px-2 py-1 text-xs text-ink-muted",
            activeLegend && !selected && "opacity-50",
          )

          return (
            <li key={category}>
              {onSelectCategory ? (
                <button
                  aria-pressed={selected}
                  className={cn(
                    itemClassName,
                    "hover:bg-surface-hover hover:text-ink",
                    focusRing,
                  )}
                  onClick={event => {
                    event.stopPropagation()
                    onSelectCategory(category)
                  }}
                  type="button"
                >
                  {content}
                </button>
              ) : (
                <span className={itemClassName}>{content}</span>
              )}
            </li>
          )
        })}
      </ol>
      {enableLegendSlider &&
        (availableScroll.left || availableScroll.right) && (
          <div className="flex shrink-0 items-center">
            {(["left", "right"] as const).map(direction => {
              const Icon = direction === "left" ? CaretLeftIcon : CaretRightIcon
              return (
                <button
                  aria-label={`Scroll chart legend ${direction}`}
                  className={cn(
                    "rounded-sm p-1 text-ink-muted hover:bg-surface-hover disabled:opacity-40",
                    focusRing,
                  )}
                  disabled={!availableScroll[direction]}
                  key={direction}
                  onClick={() => {
                    const element = list.current
                    element?.scrollBy({
                      left:
                        element.clientWidth * (direction === "left" ? -1 : 1),
                      behavior: "smooth",
                    })
                  }}
                  type="button"
                >
                  <Icon aria-hidden />
                </button>
              )
            })}
          </div>
        )}
    </div>
  )
}

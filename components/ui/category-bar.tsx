// Tremor Raw CategoryBar [v0.0.0]

"use client"

import React from "react"
import { cn } from "tailwind-variants"
import {
  AvailableChartColors,
  AvailableChartColorsKeys,
  getColorClassName,
} from "@/lib/chart-utils"

import { Tooltip } from "./tooltip"

const getMarkerBgColor = (
  marker: number | undefined,
  values: number[],
  colors: AvailableChartColorsKeys[],
): string => {
  if (marker === undefined) return ""

  if (marker === 0) {
    for (let index = 0; index < values.length; index++) {
      if (values[index] > 0) {
        return getColorClassName(colors[index], "bg")
      }
    }
  }

  let prefixSum = 0
  for (let index = 0; index < values.length; index++) {
    prefixSum += values[index]
    if (prefixSum >= marker) {
      return getColorClassName(colors[index], "bg")
    }
  }

  return getColorClassName(colors[values.length - 1], "bg")
}

const getPositionLeft = (
  value: number | undefined,
  maxValue: number,
): number => (value && maxValue ? (value / maxValue) * 100 : 0)

const sumNumericArray = (arr: number[]) =>
  arr.reduce((prefixSum, num) => prefixSum + num, 0)

const BarLabels = ({ values }: { values: number[] }) => {
  const sumValues = sumNumericArray(values)
  let prefixSum = 0
  let consecutiveHidden = 0
  const labels: { value: number; width: number; visible: boolean }[] = []

  for (const width of values) {
    prefixSum += width
    const visible =
      (width >= 0.1 * sumValues || consecutiveHidden >= 0.09 * sumValues) &&
      sumValues - prefixSum >= 0.1 * sumValues &&
      prefixSum >= 0.1 * sumValues &&
      prefixSum < 0.9 * sumValues

    consecutiveHidden = visible ? 0 : consecutiveHidden + width
    labels.push({
      value: prefixSum,
      width: getPositionLeft(width, sumValues),
      visible,
    })
  }

  return (
    <div
      className={cn(
        // base
        "relative mb-2 flex h-5 w-full text-sm font-medium",
        // text color
        "text-gray-700 dark:text-gray-300",
      )}
    >
      {labels.map(({ value, width, visible }, index) => (
        <div
          key={index}
          className="flex items-center justify-end pr-0.5"
          style={{ width: `${width}%` }}
        >
          <span
            className={cn(
              visible ? "block" : "hidden",
              "translate-x-1/2 text-sm tabular-nums",
            )}
          >
            {value}
          </span>
        </div>
      ))}
      <div className="absolute bottom-0 left-0 flex items-center">0</div>
      <div className="absolute bottom-0 right-0 flex items-center">
        {sumValues}
      </div>
    </div>
  )
}

interface CategoryBarProps extends React.HTMLAttributes<HTMLDivElement> {
  values: number[]
  colors?: AvailableChartColorsKeys[]
  marker?: { value: number; tooltip?: string; showAnimation?: boolean }
  showLabels?: boolean
}

const CategoryBar = React.forwardRef<HTMLDivElement, CategoryBarProps>(
  (
    {
      values = [],
      colors = AvailableChartColors,
      marker,
      showLabels = true,
      className,
      ...props
    },
    forwardedRef,
  ) => {
    const markerBgColor = React.useMemo(
      () => getMarkerBgColor(marker?.value, values, colors),
      [marker, values, colors],
    )

    const maxValue = React.useMemo(() => sumNumericArray(values), [values])

    const adjustedMarkerValue = React.useMemo(() => {
      if (marker === undefined) return undefined
      if (marker.value < 0) return 0
      if (marker.value > maxValue) return maxValue
      return marker.value
    }, [marker, maxValue])

    const markerPositionLeft: number = React.useMemo(
      () => getPositionLeft(adjustedMarkerValue, maxValue),
      [adjustedMarkerValue, maxValue],
    )

    return (
      <div
        ref={forwardedRef}
        className={cn(className)}
        aria-label="category bar"
        aria-valuenow={marker?.value}
        {...props}
      >
        {showLabels ? <BarLabels values={values} /> : null}
        <div className="relative flex h-2 w-full items-center">
          <div className="flex h-full flex-1 items-center gap-0.5 overflow-hidden rounded-full">
            {values.map((value, index) => {
              const barColor = colors[index] ?? "gray"
              const percentage = (value / maxValue) * 100
              return (
                <div
                  key={`item-${index}`}
                  className={cn(
                    "h-full",
                    getColorClassName(
                      barColor as AvailableChartColorsKeys,
                      "bg",
                    ),
                    percentage === 0 && "hidden",
                  )}
                  style={{ width: `${percentage}%` }}
                />
              )
            })}
          </div>

          {marker !== undefined ? (
            <div
              className={cn(
                "absolute w-2 -translate-x-1/2",
                marker.showAnimation &&
                  "transform-gpu transition-all duration-300 ease-in-out",
              )}
              style={{
                left: `${markerPositionLeft}%`,
              }}
            >
              {marker.tooltip ? (
                <Tooltip
                  content={marker.tooltip}
                  renderTrigger={
                    <button aria-label={marker.tooltip} className="block" />
                  }
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "relative mx-auto block h-4 w-1 rounded-full ring-2",
                      "ring-white dark:ring-gray-950",
                      markerBgColor,
                    )}
                  >
                    <span className="absolute size-7 translate-x-[-45%] translate-y-[-15%]" />
                  </span>
                </Tooltip>
              ) : (
                <div
                  className={cn(
                    "mx-auto h-4 w-1 rounded-full ring-2",
                    "ring-white dark:ring-gray-950",
                    markerBgColor,
                  )}
                />
              )}
            </div>
          ) : null}
        </div>
      </div>
    )
  },
)

CategoryBar.displayName = "CategoryBar"

export { CategoryBar, type CategoryBarProps }

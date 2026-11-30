'use client'

import React from 'react'
import {
  Bar,
  CartesianGrid,
  Label,
  BarChart as RechartsBarChart,
  Legend as RechartsLegend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type AxisDomain,
  type BarRectangleItem,
  type BarShapeProps,
} from 'recharts'

import {
  AvailableChartColors,
  type AvailableChartColorsKeys,
  isChartDatum,
  isSelectedBar,
  type BarSelection,
  type ChartDatum,
  constructCategoryColors,
  getColorClassName,
  getYAxisDomain,
  getEndpointTicks,
} from '@/lib/chart-utils'
import { cn as cx } from 'tailwind-variants'
import { ChartLegend } from './chart-legend'
import {
  ChartTooltip,
  normalizeChartTooltip,
  ChartTooltipObserver,
  type TooltipProps,
} from './chart-tooltip'

const renderShape = (
  props: BarShapeProps,
  category: string,
  activeBar: BarSelection | undefined,
  activeLegend: string | undefined,
  strokeClass: string,
  layout: string
) => {
  let { x, width, y, height } = props
  let lineX1, lineY1, lineX2, lineY2

  if (layout === 'horizontal' && height < 0) {
    y += height
    height = Math.abs(height) // height must be a positive number
  } else if (layout === 'vertical' && width < 0) {
    x += width
    width = Math.abs(width) // width must be a positive number
  }

  if (layout === 'horizontal') {
    lineX1 = x
    lineY1 = y
    lineX2 = x + width
    lineY2 = y
  } else {
    // vertical layout
    lineX1 = x + width
    lineY1 = y
    lineX2 = x + width
    lineY2 = y + height
  }

  return (
    <g>
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        opacity={
          activeBar || (activeLegend && activeLegend !== category)
            ? isSelectedBar(activeBar, props, category)
              ? 0.2
              : 0.1
            : 0.2
        }
      />
      <line
        x1={lineX1}
        y1={lineY1}
        x2={lineX2}
        y2={lineY2}
        stroke=""
        className={strokeClass}
        strokeWidth="2"
        opacity={
          activeBar || (activeLegend && activeLegend !== category)
            ? isSelectedBar(activeBar, props, category)
              ? 1
              : 0.5
            : 1
        }
      />
    </g>
  )
}

type BaseEventProps = {
  eventType: 'category' | 'bar'
  categoryClicked: string
  [key: string]: unknown
}

type BarChartEventProps = BaseEventProps | null | undefined

interface BarChartVariantProps extends React.HTMLAttributes<HTMLDivElement> {
  data: ChartDatum[]
  index: string
  categories: string[]
  colors?: AvailableChartColorsKeys[]
  valueFormatter?: (value: number) => string
  xValueFormatter?: (value: string) => string
  startEndOnly?: boolean
  showXAxis?: boolean
  showYAxis?: boolean
  showGridLines?: boolean
  yAxisWidth?: number
  intervalType?: 'preserveStartEnd' | 'equidistantPreserveStart'
  showTooltip?: boolean
  showLegend?: boolean
  autoMinValue?: boolean
  minValue?: number
  maxValue?: number
  allowDecimals?: boolean
  onValueChange?: (value: BarChartEventProps) => void
  enableLegendSlider?: boolean
  tickGap?: number
  barCategoryGap?: string | number
  xAxisLabel?: string
  yAxisLabel?: string
  type?: 'default' | 'stacked' | 'percent'
  legendPosition?: 'left' | 'center' | 'right'
  tooltipCallback?: (tooltipCallbackContent: TooltipProps) => void
  customTooltip?: React.ComponentType<TooltipProps>
  syncId?: string
  layout?: 'vertical' | 'horizontal'
}

const BarChartVariant = React.forwardRef<HTMLDivElement, BarChartVariantProps>(
  (props, forwardedRef) => {
    const {
      data = [],
      categories = [],
      index,
      colors = AvailableChartColors,
      valueFormatter = (value: number) => value.toString(),
      xValueFormatter = (value: string) => value.toString(),
      startEndOnly = false,
      showXAxis = true,
      showYAxis = true,
      showGridLines = true,
      yAxisWidth = 56,
      intervalType = 'equidistantPreserveStart',
      showTooltip = true,
      showLegend = true,
      autoMinValue = false,
      minValue,
      maxValue,
      allowDecimals = true,
      className,
      onValueChange,
      enableLegendSlider = false,
      barCategoryGap = '2%',
      tickGap = 5,
      xAxisLabel,
      yAxisLabel,
      type = 'default',
      legendPosition = 'right',
      tooltipCallback,
      customTooltip,
      syncId,
      layout = 'horizontal',
      ...other
    } = props
    const CustomTooltip = customTooltip
    const paddingValue =
      (!showXAxis && !showYAxis) || (startEndOnly && !showYAxis) ? 0 : 20
    const [legendHeight, setLegendHeight] = React.useState(60)
    const [activeLegend, setActiveLegend] = React.useState<string | undefined>(
      undefined
    )
    const categoryColors = constructCategoryColors(categories, colors)
    const [activeBar, setActiveBar] = React.useState<BarSelection>()
    const yAxisDomain = getYAxisDomain(autoMinValue, minValue, maxValue)
    const hasOnValueChange = !!onValueChange
    const stacked = type === 'stacked' || type === 'percent'

    function valueToPercent(value: number) {
      return `${(value * 100).toFixed(0)}%`
    }

    function onBarClick(
      bar: BarRectangleItem,
      category: string,
      event: React.MouseEvent
    ) {
      event.stopPropagation()
      if (!onValueChange) return

      if (isSelectedBar(activeBar, bar, category)) {
        setActiveLegend(undefined)
        setActiveBar(undefined)
        onValueChange(null)
        return
      }

      setActiveLegend(category)
      setActiveBar({ category, bar })
      onValueChange({
        ...(isChartDatum(bar.payload) ? bar.payload : {}),
        eventType: 'bar',
        categoryClicked: category,
      })
    }

    function onCategoryClick(dataKey: string) {
      if (!hasOnValueChange) return
      if (dataKey === activeLegend && !activeBar) {
        setActiveLegend(undefined)
        onValueChange?.(null)
      } else {
        setActiveLegend(dataKey)
        onValueChange?.({
          eventType: 'category',
          categoryClicked: dataKey,
        })
      }
      setActiveBar(undefined)
    }

    return (
      <div
        ref={forwardedRef}
        className={cx('h-80 w-full', className)}

        {...other}
      >
        <ResponsiveContainer>
          <RechartsBarChart
            data={data}
            onClick={
              hasOnValueChange && (activeLegend || activeBar)
                ? () => {
                    setActiveBar(undefined)
                    setActiveLegend(undefined)
                    onValueChange?.(null)
                  }
                : undefined
            }
            margin={{
              bottom: xAxisLabel ? 30 : undefined,
              left: yAxisLabel ? 20 : undefined,
              right: yAxisLabel ? 5 : undefined,
              top: 10,
            }}
            stackOffset={type === 'percent' ? 'expand' : undefined}
            layout={layout}
            barCategoryGap={barCategoryGap}
            syncId={syncId}
          >
            {showGridLines ? (
              <CartesianGrid
                className={cx('stroke-gray-100 stroke-1 dark:stroke-gray-900')}
                horizontal={layout !== 'vertical'}
                vertical={layout === 'vertical'}
              />
            ) : null}
            <XAxis
              hide={!showXAxis}
              tick={{
                transform:
                  layout !== 'vertical' ? 'translate(0, 6)' : undefined,
              }}
              fill=""
              stroke=""
              className={cx(
                // base
                'text-xs',
                // text fill
                'mt-4 fill-ink-muted'
              )}
              tickLine={false}
              axisLine={false}
              minTickGap={tickGap}
              tickFormatter={(value) => xValueFormatter(String(value))}
              {...(layout !== 'vertical'
                ? {
                    padding: {
                      left: paddingValue,
                      right: paddingValue,
                    },
                    dataKey: index,
                    interval: startEndOnly ? 'preserveStartEnd' : intervalType,
                    ticks: startEndOnly
                      ? getEndpointTicks(data, index)
                      : undefined,
                  }
                : {
                    type: 'number',
                    domain: yAxisDomain as AxisDomain,
                    tickFormatter:
                      type === 'percent' ? valueToPercent : valueFormatter,
                    allowDecimals: allowDecimals,
                  })}
            >
              {xAxisLabel && (
                <Label
                  position="insideBottom"
                  offset={-20}
                  className="fill-ink text-sm font-medium"
                >
                  {xAxisLabel}
                </Label>
              )}
            </XAxis>
            <YAxis
              width={yAxisWidth}
              hide={!showYAxis}
              axisLine={false}
              tickLine={layout === 'horizontal' && true}
              tickSize={6}
              fill=""
              stroke=""
              className={cx(
                // base
                'text-xs',
                // text fill
                'fill-gray-500 stroke-gray-800 dark:fill-gray-500 dark:stroke-gray-300'
              )}
              tick={{
                transform:
                  layout !== 'vertical'
                    ? 'translate(-3, 0)'
                    : 'translate(0, 0)',
              }}
              {...(layout !== 'vertical'
                ? {
                    type: 'number',
                    domain: yAxisDomain as AxisDomain,
                    tickFormatter:
                      type === 'percent' ? valueToPercent : valueFormatter,
                    allowDecimals: allowDecimals,
                  }
                : {
                    dataKey: index,
                    ticks: startEndOnly
                      ? getEndpointTicks(data, index)
                      : undefined,
                    type: 'category',
                    interval: 'equidistantPreserveStart',
                  })}
            >
              {yAxisLabel && (
                <Label
                  position="insideLeft"
                  style={{ textAnchor: 'middle' }}
                  angle={-90}
                  offset={-15}
                  className="fill-ink text-sm font-medium"
                >
                  {yAxisLabel}
                </Label>
              )}
            </YAxis>
            <Tooltip
              wrapperStyle={{ outline: 'none' }}
              isAnimationActive={true}
              animationDuration={100}
              cursor={{ fill: 'var(--color-line-strong)', opacity: '0.15' }}
              offset={20}
              position={{
                y: layout === 'horizontal' ? 0 : undefined,
                x: layout === 'horizontal' ? undefined : yAxisWidth + 20,
              }}
              content={(props) => {
                const tooltip = normalizeChartTooltip(
                  props,
                  index,
                  categoryColors
                )

                return (
                  <>
                    <ChartTooltipObserver
                      tooltip={tooltip}
                      onChange={tooltipCallback}
                    />
                    {showTooltip &&
                      tooltip.active &&
                      (CustomTooltip ? (
                        <CustomTooltip {...tooltip} />
                      ) : (
                        <ChartTooltip
                          {...tooltip}
                          valueFormatter={valueFormatter}
                          xValueFormatter={xValueFormatter}
                          className="min-w-44"
                        />
                      ))}
                  </>
                )
              }}
            />
            {showLegend ? (
              <RechartsLegend
                verticalAlign="top"
                height={legendHeight}
                content={
                  <ChartLegend
                    activeLegend={activeLegend}
                    categoryColors={categoryColors}
                    enableLegendSlider={enableLegendSlider}
                    legendPosition={legendPosition}
                    marker="square"
                    onSelectCategory={
                      hasOnValueChange ? onCategoryClick : undefined
                    }
                    setLegendHeight={setLegendHeight}
                    yAxisWidth={yAxisWidth}
                  />
                }
              />
            ) : null}
            {categories.map((category) => (
              <Bar
                className={cx(
                  getColorClassName(categoryColors.get(category), 'fill'),
                  onValueChange ? 'cursor-pointer' : ''
                )}
                key={category}
                name={category}
                type="linear"
                dataKey={category}
                stackId={stacked ? 'stack' : undefined}
                isAnimationActive={false}
                fill=""
                shape={(props: BarShapeProps) => {
                  const strokeClass = getColorClassName(
                    categoryColors.get(category),
                    'stroke'
                  )
                  return renderShape(
                    props,
                    category,
                    activeBar,
                    activeLegend,
                    strokeClass,
                    layout
                  )
                }}
                onClick={(bar, _, event) => onBarClick(bar, category, event)}
              />
            ))}
          </RechartsBarChart>
        </ResponsiveContainer>
      </div>
    )
  }
)

BarChartVariant.displayName = 'BarChartVariant'

export { BarChartVariant, type BarChartVariantProps }

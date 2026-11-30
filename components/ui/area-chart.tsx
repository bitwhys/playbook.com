// Tremor Raw AreaChart [v0.3.0]

'use client'

import React from 'react'
import {
  Area,
  CartesianGrid,
  Dot,
  Label,
  Line,
  AreaChart as RechartsAreaChart,
  Legend as RechartsLegend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type AxisDomain,
  type ActiveDotProps,
  type DotItemDotProps,
} from 'recharts'

import {
  AvailableChartColors,
  type AvailableChartColorsKeys,
  isChartDatum,
  type ChartDatum,
  constructCategoryColors,
  getColorClassName,
  getYAxisDomain,
  getEndpointTicks,
  hasOnlyOneValueForKey,
} from '@/lib/chart-utils'
import { cn as cx } from 'tailwind-variants'
import { ChartLegend } from './chart-legend'
import {
  ChartTooltip,
  normalizeChartTooltip,
  ChartTooltipObserver,
  type TooltipProps,
} from './chart-tooltip'

//#region Legend

interface ActiveDot {
  index?: number
  dataKey?: string
}

type BaseEventProps = {
  eventType: 'dot' | 'category'
  categoryClicked: string
  [key: string]: unknown
}

type AreaChartEventProps = BaseEventProps | null | undefined

interface AreaChartProps extends React.HTMLAttributes<HTMLDivElement> {
  data: ChartDatum[]
  index: string
  categories: string[]
  colors?: AvailableChartColorsKeys[]
  valueFormatter?: (value: number) => string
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
  onValueChange?: (value: AreaChartEventProps) => void
  enableLegendSlider?: boolean
  tickGap?: number
  connectNulls?: boolean
  xAxisLabel?: string
  yAxisLabel?: string
  type?: 'default' | 'stacked' | 'percent'
  legendPosition?: 'left' | 'center' | 'right'
  fill?: 'gradient' | 'solid' | 'none'
  tooltipCallback?: (tooltipCallbackContent: TooltipProps) => void
  customTooltip?: React.ComponentType<TooltipProps>
}

const AreaChart = React.forwardRef<HTMLDivElement, AreaChartProps>(
  (props, ref) => {
    const {
      data = [],
      categories = [],
      index,
      colors = AvailableChartColors,
      valueFormatter = (value: number) => value.toString(),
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
      connectNulls = false,
      className,
      onValueChange,
      enableLegendSlider = false,
      tickGap = 5,
      xAxisLabel,
      yAxisLabel,
      type = 'default',
      legendPosition = 'right',
      fill = 'gradient',
      tooltipCallback,
      customTooltip,
      ...other
    } = props
    const CustomTooltip = customTooltip
    const paddingValue =
      (!showXAxis && !showYAxis) || (startEndOnly && !showYAxis) ? 0 : 20
    const [legendHeight, setLegendHeight] = React.useState(60)
    const [activeDot, setActiveDot] = React.useState<ActiveDot | undefined>(
      undefined
    )
    const [activeLegend, setActiveLegend] = React.useState<string | undefined>(
      undefined
    )
    const categoryColors = constructCategoryColors(categories, colors)

    const yAxisDomain = getYAxisDomain(autoMinValue, minValue, maxValue)
    const hasOnValueChange = !!onValueChange
    const stacked = type === 'stacked' || type === 'percent'
    const areaId = React.useId()

    const getFillContent = ({
      fillType,
      activeDot,
      activeLegend,
      category,
    }: {
      fillType: AreaChartProps['fill']
      activeDot: ActiveDot | undefined
      activeLegend: string | undefined
      category: string
    }) => {
      const stopOpacity =
        activeDot || (activeLegend && activeLegend !== category) ? 0.1 : 0.3

      switch (fillType) {
        case 'none':
          return <stop stopColor="currentColor" stopOpacity={0} />
        case 'gradient':
          return (
            <>
              <stop
                offset="5%"
                stopColor="currentColor"
                stopOpacity={stopOpacity}
              />
              <stop offset="95%" stopColor="currentColor" stopOpacity={0} />
            </>
          )
        case 'solid':
        default:
          return <stop stopColor="currentColor" stopOpacity={stopOpacity} />
      }
    }

    function valueToPercent(value: number) {
      return `${(value * 100).toFixed(0)}%`
    }

    function onDotClick(
      { index, payload }: ActiveDotProps,
      category: string,
      event: React.MouseEvent
    ) {
      event.stopPropagation()

      if (!hasOnValueChange) return
      if (
        (index === activeDot?.index && category === activeDot?.dataKey) ||
        (hasOnlyOneValueForKey(data, category) &&
          activeLegend &&
          activeLegend === category)
      ) {
        setActiveLegend(undefined)
        setActiveDot(undefined)
        onValueChange?.(null)
      } else {
        setActiveLegend(category)
        setActiveDot({
          index: index,
          dataKey: category,
        })
        onValueChange?.({
          ...(isChartDatum(payload) ? payload : {}),
          eventType: 'dot',
          categoryClicked: category,
        })
      }
    }

    function onCategoryClick(dataKey: string) {
      if (!hasOnValueChange) return
      if (
        (dataKey === activeLegend && !activeDot) ||
        (hasOnlyOneValueForKey(data, dataKey) &&
          activeDot &&
          activeDot.dataKey === dataKey)
      ) {
        setActiveLegend(undefined)
        onValueChange?.(null)
      } else {
        setActiveLegend(dataKey)
        onValueChange?.({
          eventType: 'category',
          categoryClicked: dataKey,
        })
      }
      setActiveDot(undefined)
    }

    return (
      <div
        ref={ref}
        className={cx('h-80 w-full', className)}

        {...other}
      >
        <ResponsiveContainer>
          <RechartsAreaChart
            data={data}
            onClick={
              hasOnValueChange && (activeLegend || activeDot)
                ? () => {
                    setActiveDot(undefined)
                    setActiveLegend(undefined)
                    onValueChange?.(null)
                  }
                : undefined
            }
            margin={{
              bottom: xAxisLabel ? 30 : undefined,
              left: yAxisLabel ? 20 : undefined,
              right: yAxisLabel ? 5 : undefined,
              top: 5,
            }}
            stackOffset={type === 'percent' ? 'expand' : undefined}
          >
            {showGridLines ? (
              <CartesianGrid
                className={cx('stroke-gray-200 stroke-1 dark:stroke-gray-800')}
                horizontal={true}
                vertical={false}
              />
            ) : null}
            <XAxis
              padding={{ left: paddingValue, right: paddingValue }}
              hide={!showXAxis}
              dataKey={index}
              interval={startEndOnly ? 'preserveStartEnd' : intervalType}
              tick={{ transform: 'translate(0, 6)' }}
              ticks={startEndOnly ? getEndpointTicks(data, index) : undefined}
              fill=""
              stroke=""
              className={cx(
                // base
                'text-xs',
                // text fill
                'fill-ink-muted'
              )}
              tickLine={false}
              axisLine={false}
              minTickGap={tickGap}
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
              tickLine={false}
              type="number"
              domain={yAxisDomain as AxisDomain}
              tick={{ transform: 'translate(-3, 0)' }}
              fill=""
              stroke=""
              className={cx(
                // base
                'text-xs',
                // text fill
                'fill-ink-muted'
              )}
              tickFormatter={
                type === 'percent' ? valueToPercent : valueFormatter
              }
              allowDecimals={allowDecimals}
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
              cursor={{ stroke: 'var(--color-line-strong)', strokeWidth: 1 }}
              offset={20}
              position={{ y: 0 }}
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
                    marker="line"
                    onSelectCategory={
                      hasOnValueChange ? onCategoryClick : undefined
                    }
                    setLegendHeight={setLegendHeight}
                    yAxisWidth={yAxisWidth}
                  />
                }
              />
            ) : null}
            {categories.map((category, categoryIndex) => {
              const categoryId = `${areaId}-${categoryIndex}`
              return (
                <React.Fragment key={category}>
                  <defs>
                    <linearGradient
                      className={cx(
                        getColorClassName(categoryColors.get(category), 'text')
                      )}
                      id={categoryId}
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      {getFillContent({
                        fillType: fill,
                        activeDot: activeDot,
                        activeLegend: activeLegend,
                        category: category,
                      })}
                    </linearGradient>
                  </defs>
                  <Area
                    className={cx(
                      getColorClassName(categoryColors.get(category), 'stroke')
                    )}
                    strokeOpacity={
                      activeDot || (activeLegend && activeLegend !== category)
                        ? 0.3
                        : 1
                    }
                    activeDot={(props: ActiveDotProps) => {
                      const {
                        cx: cxCoord,
                        cy: cyCoord,
                        stroke,
                        strokeLinecap,
                        strokeLinejoin,
                        strokeWidth,
                      } = props
                      return (
                        <Dot
                          className={cx(
                            'stroke-surface-raised',
                            onValueChange ? 'cursor-pointer' : '',
                            getColorClassName(
                              categoryColors.get(category),
                              'fill'
                            )
                          )}
                          cx={cxCoord}
                          cy={cyCoord}
                          r={5}
                          fill=""
                          stroke={stroke}
                          strokeLinecap={strokeLinecap}
                          strokeLinejoin={strokeLinejoin}
                          strokeWidth={strokeWidth}
                          onClick={(_, event) =>
                            onDotClick(props, category, event)
                          }
                        />
                      )
                    }}
                    dot={(props: DotItemDotProps) => {
                      const {
                        stroke,
                        strokeLinecap,
                        strokeLinejoin,
                        strokeWidth,
                        cx: cxCoord,
                        cy: cyCoord,

                        index,
                      } = props

                      if (
                        (hasOnlyOneValueForKey(data, category) &&
                          !(
                            activeDot ||
                            (activeLegend && activeLegend !== category)
                          )) ||
                        (activeDot?.index === index &&
                          activeDot?.dataKey === category)
                      ) {
                        return (
                          <Dot
                            key={index}
                            cx={cxCoord}
                            cy={cyCoord}
                            r={5}
                            stroke={stroke}
                            fill=""
                            strokeLinecap={strokeLinecap}
                            strokeLinejoin={strokeLinejoin}
                            strokeWidth={strokeWidth}
                            className={cx(
                              'stroke-surface-raised',
                              onValueChange ? 'cursor-pointer' : '',
                              getColorClassName(
                                categoryColors.get(category),
                                'fill'
                              )
                            )}
                          />
                        )
                      }
                      return <React.Fragment key={index}></React.Fragment>
                    }}
                    name={category}
                    type="linear"
                    dataKey={category}
                    stroke=""
                    strokeWidth={2}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    isAnimationActive={false}
                    connectNulls={connectNulls}
                    stackId={stacked ? 'stack' : undefined}
                    fill={`url(#${categoryId})`}
                  />
                </React.Fragment>
              )
            })}
            {/* hidden lines to increase clickable target area */}
            {onValueChange
              ? categories.map((category) => (
                  <Line
                    className={cx('cursor-pointer')}
                    strokeOpacity={0}
                    key={`target-${category}`}
                    name={category}
                    type="linear"
                    dataKey={category}
                    stroke="transparent"
                    fill="transparent"
                    legendType="none"
                    tooltipType="none"
                    strokeWidth={12}
                    connectNulls={connectNulls}
                    onClick={(_, event) => {
                      event.stopPropagation()
                      onCategoryClick(category)
                    }}
                  />
                ))
              : null}
          </RechartsAreaChart>
        </ResponsiveContainer>
      </div>
    )
  }
)

AreaChart.displayName = 'AreaChart'

export {
  AreaChart,
  type AreaChartEventProps,
  type TooltipProps,
  type AreaChartProps,
}

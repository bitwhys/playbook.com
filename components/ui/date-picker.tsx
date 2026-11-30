// Tremor Date Picker [v1.0.5]

'use client'

import { Time } from '@internationalized/date'
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
  type PopoverContentProps,
} from './popover'
import {
  AriaTimeFieldProps,
  TimeValue,
  useDateSegment,
  useTimeField,
} from '@react-aria/datepicker'
import {
  useTimeFieldState,
  type DateFieldState,
  type DateSegment,
} from '@react-stately/datepicker'
import { CalendarBlankIcon, MinusIcon } from '@phosphor-icons/react'
import {
  endOfMonth,
  format,
  isSameDay,
  startOfDay,
  startOfMonth,
  type Locale,
} from 'date-fns'
import { enUS } from 'date-fns/locale'
import * as React from 'react'
import { tv, type VariantProps } from 'tailwind-variants'

import { cn as cx } from 'tailwind-variants'
import { focusInput, focusRing, hasErrorInput } from './control-styles'

import { Button } from './button'
import { Calendar as CalendarPrimitive, type Matcher } from './calendar'

//#region TimeInput
// ============================================================================

function uses12HourClock(locale: string) {
  return new Intl.DateTimeFormat(locale, { hour: 'numeric' }).resolvedOptions()
    .hour12
}

function timeOf(date?: Date) {
  return date ? new Time(date.getHours(), date.getMinutes()) : new Time(0, 0)
}

function withTime(date: Date | undefined, time: TimeValue | null) {
  if (!date) return undefined
  const result = new Date(date)
  result.setHours(time?.hour ?? 0, time?.minute ?? 0)
  return result
}

type TimeSegmentProps = {
  segment: DateSegment
  state: DateFieldState
}

const TimeSegment = ({ segment, state }: TimeSegmentProps) => {
  const ref = React.useRef<HTMLDivElement>(null)

  const { segmentProps } = useDateSegment(segment, state, ref)

  const isColon = segment.type === 'literal' && segment.text === ':'
  const isSpace = segment.type === 'literal' && segment.text === ' '

  const isDecorator = isColon || isSpace

  return (
    <div
      {...segmentProps}
      ref={ref}
      className={cx(
        // base
        'relative block w-full appearance-none rounded-md border px-2.5 py-1.5 text-left uppercase tabular-nums shadow-xs outline-hidden transition sm:text-sm',
        // border color
        'border-line-strong',
        // text color
        'text-ink',
        // background color
        'bg-surface-raised',
        // focus
        focusInput,
        // invalid (optional)
        'invalid:border-red-500 invalid:ring-2 invalid:ring-red-200 group-aria-invalid/time-input:border-red-500 group-aria-invalid/time-input:ring-2 group-aria-invalid/time-input:ring-red-200 dark:group-aria-invalid/time-input:ring-red-400/20',
        {
          'w-fit! border-none bg-transparent px-0 text-gray-400 shadow-none':
            isDecorator,
          hidden: isSpace,
          'border-gray-300 bg-gray-100 text-gray-400 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-500':
            state.isDisabled,
          'bg-transparent! text-gray-400!': !segment.isEditable,
        }
      )}
    >
      <span
        aria-hidden="true"
        className={cx(
          'pointer-events-none block w-full text-left text-gray-700 sm:text-sm',
          {
            hidden: !segment.isPlaceholder,
            'h-0': !segment.isPlaceholder,
          }
        )}
      >
        {segment.placeholder}
      </span>
      {segment.isPlaceholder ? ' ' : segment.text}
    </div>
  )
}

type TimeInputProps = { locale: string } & Omit<
  AriaTimeFieldProps<TimeValue>,
  'label' | 'shouldForceLeadingZeros' | 'description' | 'errorMessage'
>

const TimeInput = React.forwardRef<HTMLDivElement, TimeInputProps>(
  ({ hourCycle, locale, ...props }: TimeInputProps, ref) => {
    const innerRef = React.useRef<HTMLDivElement>(null)

    React.useImperativeHandle<HTMLDivElement | null, HTMLDivElement | null>(
      ref,
      () => innerRef?.current
    )

    const state = useTimeFieldState({
      hourCycle: hourCycle,
      locale: locale,
      shouldForceLeadingZeros: true,
      ...props,
    })

    const { fieldProps } = useTimeField(
      {
        ...props,
        hourCycle: hourCycle,
        shouldForceLeadingZeros: true,
      },
      state,
      innerRef
    )

    return (
      <div
        {...fieldProps}
        ref={innerRef}
        className="group/time-input inline-flex w-full gap-x-2"
      >
        {state.segments.map((segment, i) => (
          <TimeSegment key={i} segment={segment} state={state} />
        ))}
      </div>
    )
  }
)
TimeInput.displayName = 'TimeInput'

//#region Trigger
// ============================================================================

const triggerStyles = tv({
  base: [
    // base
    'peer flex w-full cursor-pointer appearance-none items-center gap-x-2 truncate rounded-md border px-3 py-2 shadow-xs outline-hidden transition-all sm:text-sm',
    // background color
    'bg-surface-raised',
    // border color
    'border-line-strong',
    // text color
    'text-ink',
    // placeholder color
    'placeholder:text-ink-placeholder',
    // hover
    'hover:bg-gray-50 dark:hover:bg-gray-950/50',
    // disabled
    'disabled:pointer-events-none',
    'disabled:bg-gray-100 disabled:text-gray-400',
    'dark:disabled:border-gray-800 dark:disabled:bg-gray-800 dark:disabled:text-gray-500',
    // focus
    focusInput,
    // invalid (optional)
    // "dark:aria-invalid:ring-red-400/20 aria-invalid:ring-2 aria-invalid:ring-red-200 aria-invalid:border-red-500 invalid:ring-2 invalid:ring-red-200 invalid:border-red-500"
  ],
  variants: {
    hasError: {
      true: hasErrorInput,
    },
  },
})

interface TriggerProps
  extends React.ComponentProps<'button'>, VariantProps<typeof triggerStyles> {
  placeholder?: string
}

const Trigger = React.forwardRef<HTMLButtonElement, TriggerProps>(
  (
    { className, children, placeholder, hasError, ...props }: TriggerProps,
    forwardedRef
  ) => {
    return (
      <PopoverTrigger
        ref={forwardedRef}
        className={cx(triggerStyles({ hasError }), className)}
        {...props}
      >
        <CalendarBlankIcon
          aria-hidden
          className="size-5 shrink-0 text-ink-placeholder"
        />
        <span className="flex-1 overflow-hidden text-ellipsis whitespace-nowrap text-left text-ink">
          {children ? (
            children
          ) : placeholder ? (
            <span className="text-ink-placeholder">{placeholder}</span>
          ) : null}
        </span>
      </PopoverTrigger>
    )
  }
)

Trigger.displayName = 'DatePicker.Trigger'

//#region Popover
// ============================================================================

function CalendarPopover({ className, ...props }: PopoverContentProps) {
  return (
    <PopoverContent
      {...props}
      className={cx(
        'w-fit max-h-(--available-height) max-w-[95vw] overflow-auto overscroll-contain p-0 text-sm',
        className
      )}
      initialFocus={false}
      side="bottom"
      sideOffset={10}
    />
  )
}

//#region Preset
// ============================================================================

type DateRange = {
  from: Date | undefined
  to?: Date | undefined
}

interface Preset {
  label: string
}

interface DatePreset extends Preset {
  date: Date
}

interface DateRangePreset extends Preset {
  dateRange: DateRange
}

type PresetContainerProps<TPreset extends Preset, TValue> = {
  presets: TPreset[]
  valueOf: (preset: TPreset) => TValue
  onSelect: (value: TValue) => void
  matchesCurrent: (value: TValue) => boolean
}

const PresetContainer = <TPreset extends Preset, TValue>({
  presets,
  valueOf,
  onSelect,
  matchesCurrent,
}: PresetContainerProps<TPreset, TValue>) => {
  return (
    <ul className="flex items-start gap-x-2 sm:flex-col">
      {presets.map((preset, index) => {
        return (
          <li key={index} className="sm:w-full sm:py-px">
            <button
              title={preset.label}
              className={cx(
                // base
                'relative w-full overflow-hidden text-ellipsis whitespace-nowrap rounded-sm border px-2.5 py-1.5 text-left text-base shadow-xs outline-hidden transition-all sm:border-none sm:py-2 sm:text-sm sm:shadow-none',
                // text color
                'text-gray-700 dark:text-gray-300',
                // border color
                'border-line',
                // focus
                focusRing,
                // background color
                'focus-visible:bg-gray-100 dark:focus-visible:bg-gray-900',
                'hover:bg-gray-100 dark:hover:bg-gray-900',
                {
                  'bg-surface-sunken': matchesCurrent(valueOf(preset)),
                }
              )}
              onClick={() => onSelect(valueOf(preset))}
              type="button"
              aria-label={`Select ${preset.label}`}
            >
              <span>{preset.label}</span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}

PresetContainer.displayName = 'DatePicker.PresetContainer'

//#region Date Picker Shared
// ============================================================================

const formatDate = (
  date: Date,
  locale: Locale,
  includeTime?: boolean
): string => {
  const usesAmPm = uses12HourClock(locale.code)
  let dateString: string

  if (includeTime) {
    dateString = usesAmPm
      ? format(date, 'dd MMM, yyyy h:mm a', { locale })
      : format(date, 'dd MMM, yyyy HH:mm', { locale })
  } else {
    dateString = format(date, 'dd MMM, yyyy', { locale })
  }

  return dateString
}

type CalendarProps = {
  fromYear?: number
  toYear?: number
  fromMonth?: Date
  toMonth?: Date
  fromDay?: Date
  toDay?: Date
  fromDate?: Date
  toDate?: Date
  locale?: Locale
}

type Translations = {
  cancel?: string
  apply?: string
  start?: string
  end?: string
  range?: string
}

interface PickerProps extends CalendarProps {
  className?: string
  disabled?: boolean
  disabledDays?: Matcher | Matcher[] | undefined
  required?: boolean
  showTimePicker?: boolean
  placeholder?: string
  enableYearNavigation?: boolean
  disableNavigation?: boolean
  hasError?: boolean
  id?: string
  // Customize the date picker for different languages.
  translations?: Translations
  align?: 'center' | 'end' | 'start'
  'aria-invalid'?: boolean
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-required'?: boolean
}

//#region Single Date Picker
// ============================================================================

interface SingleProps extends Omit<PickerProps, 'translations'> {
  controlled: boolean
  presets?: DatePreset[]
  defaultValue?: Date
  value?: Date
  onChange?: (date: Date | undefined) => void
  translations?: Omit<Translations, 'range'>
}

const SingleDatePicker = ({
  controlled,
  defaultValue,
  value,
  onChange,
  presets,
  disabled,
  disabledDays,
  disableNavigation,
  className,
  showTimePicker,
  placeholder = 'Select date',
  hasError,
  translations,
  enableYearNavigation = false,
  locale = enUS,
  align = 'center',
  ...props
}: SingleProps) => {
  const [open, setOpen] = React.useState(false)
  const [uncontrolledDate, setUncontrolledDate] = React.useState(defaultValue)
  const committed = controlled ? value : uncontrolledDate
  const [date, setDate] = React.useState(committed)
  const [month, setMonth] = React.useState(committed)
  const [time, setTime] = React.useState<TimeValue | null>(() =>
    timeOf(committed)
  )

  const onCancel = () => setOpen(false)

  const onOpenChange = (nextOpen: boolean) => {
    if (nextOpen) {
      setDate(committed)
      setMonth(committed)
      setTime(timeOf(committed))
    }
    setOpen(nextOpen)
  }

  const onDateChange = (nextDate: Date | undefined) => {
    setDate(showTimePicker ? withTime(nextDate, time) : nextDate)
    if (nextDate) setMonth(nextDate)
  }

  const onTimeChange = (nextTime: TimeValue | null) => {
    setTime(nextTime)
    setDate(withTime(date, nextTime))
  }

  const displayed = open ? date : committed
  const formattedDate = displayed
    ? formatDate(displayed, locale, showTimePicker)
    : null

  const onApply = () => {
    if (!controlled) setUncontrolledDate(date)
    setOpen(false)
    onChange?.(date)
  }

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <Trigger
        placeholder={placeholder}
        id={props.id}
        disabled={disabled}
        className={className}
        hasError={hasError}
        aria-required={props.required || props['aria-required']}
        aria-invalid={props['aria-invalid']}
        aria-label={props['aria-label']}
        aria-labelledby={props['aria-labelledby']}
      >
        {formattedDate}
      </Trigger>
      <CalendarPopover
        align={align}
        aria-label={props['aria-label'] ?? placeholder}
      >
        <div className="flex">
          <div className="flex flex-col sm:flex-row sm:items-start">
            {presets && presets.length > 0 && (
              <div className="flex w-full items-center overflow-auto border-b border-line p-2 sm:w-40 sm:shrink-0 sm:border-r sm:border-b-0">
                <div className="sm:w-full">
                  <PresetContainer
                    valueOf={(preset) => preset.date}
                    matchesCurrent={(presetDate) =>
                      !!date && isSameDay(date, presetDate)
                    }
                    presets={presets}
                    onSelect={onDateChange}
                  />
                </div>
              </div>
            )}
            <div>
              <CalendarPrimitive
                mode="single"
                month={month}
                onMonthChange={setMonth}
                selected={date}
                onSelect={onDateChange}
                disabled={disabledDays}
                locale={locale}
                enableYearNavigation={enableYearNavigation}
                disableNavigation={disableNavigation}
                initialFocus
                {...props}
                fromDate={props.fromDate ?? props.fromDay}
                toDate={props.toDate ?? props.toDay}
                id={undefined}
              />
              {showTimePicker && (
                <div className="border-t border-line p-3">
                  <TimeInput
                    locale={locale.code}
                    aria-label="Time"
                    onChange={onTimeChange}
                    isDisabled={!date}
                    value={time}
                    isRequired={props.required}
                  />
                </div>
              )}
              <div className="flex items-center gap-x-2 border-t border-line p-3">
                <Button
                  variant="secondary"
                  className="h-8 w-full"
                  type="button"
                  onClick={onCancel}
                >
                  {translations?.cancel ?? 'Cancel'}
                </Button>
                <Button
                  variant="primary"
                  className="h-8 w-full"
                  type="button"
                  onClick={onApply}
                >
                  {translations?.apply ?? 'Apply'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </CalendarPopover>
    </Popover>
  )
}

//#region Range Date Picker
// ============================================================================

interface RangeProps extends PickerProps {
  controlled: boolean
  presets?: DateRangePreset[]
  defaultValue?: DateRange
  value?: DateRange
  onChange?: (dateRange: DateRange | undefined) => void
}

const RangeDatePicker = ({
  controlled,
  defaultValue,
  value,
  onChange,
  presets,
  disabled,
  disableNavigation,
  disabledDays,
  enableYearNavigation = false,
  locale = enUS,
  showTimePicker,
  placeholder = 'Select date range',
  hasError,
  translations,
  align = 'center',
  className,
  ...props
}: RangeProps) => {
  const [open, setOpen] = React.useState(false)
  const [uncontrolledRange, setUncontrolledRange] = React.useState(defaultValue)
  const committed = controlled ? value : uncontrolledRange
  const [range, setRange] = React.useState(committed)
  const [month, setMonth] = React.useState(committed?.from)
  const [startTime, setStartTime] = React.useState<TimeValue | null>(() =>
    timeOf(committed?.from)
  )
  const [endTime, setEndTime] = React.useState<TimeValue | null>(() =>
    timeOf(committed?.to)
  )

  const onCancel = () => setOpen(false)

  const onOpenChange = (nextOpen: boolean) => {
    if (nextOpen) {
      setRange(committed)
      setMonth(committed?.from)
      setStartTime(timeOf(committed?.from))
      setEndTime(timeOf(committed?.to))
    }
    setOpen(nextOpen)
  }

  const onRangeChange = (nextRange: DateRange | undefined) => {
    setRange(
      nextRange && showTimePicker
        ? {
            from: withTime(nextRange.from, startTime),
            to: withTime(nextRange.to, endTime),
          }
        : nextRange
    )
    if (nextRange?.from) setMonth(nextRange.from)
  }

  const onTimeChange = (
    nextTime: TimeValue | null,
    position: 'start' | 'end'
  ) => {
    if (position === 'start') {
      setStartTime(nextTime)
      if (range) setRange({ ...range, from: withTime(range.from, nextTime) })
    } else {
      setEndTime(nextTime)
      if (range) setRange({ ...range, to: withTime(range.to, nextTime) })
    }
  }

  const displayed = open ? range : committed
  const displayRange = displayed
    ? `${displayed.from ? formatDate(displayed.from, locale, showTimePicker) : ''} - ${displayed.to ? formatDate(displayed.to, locale, showTimePicker) : ''}`
    : null

  const onApply = () => {
    if (!controlled) setUncontrolledRange(range)
    setOpen(false)
    onChange?.(range)
  }

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <Trigger
        placeholder={placeholder}
        id={props.id}
        disabled={disabled}
        className={className}
        hasError={hasError}
        aria-required={props.required || props['aria-required']}
        aria-invalid={props['aria-invalid']}
        aria-label={props['aria-label']}
        aria-labelledby={props['aria-labelledby']}
      >
        {displayRange}
      </Trigger>
      <CalendarPopover
        align={align}
        aria-label={props['aria-label'] ?? placeholder}
      >
        <div className="flex">
          <div className="flex flex-col overflow-x-auto sm:flex-row sm:items-start">
            {presets && presets.length > 0 && (
              <div className="flex w-full items-center overflow-auto border-b border-line p-2 sm:w-40 sm:shrink-0 sm:border-r sm:border-b-0">
                <div className="sm:w-full">
                  <PresetContainer
                    valueOf={(preset) => preset.dateRange}
                    matchesCurrent={(presetRange) =>
                      !!range?.from &&
                      !!range.to &&
                      !!presetRange.from &&
                      !!presetRange.to &&
                      isSameDay(range.from, presetRange.from) &&
                      isSameDay(range.to, presetRange.to)
                    }
                    presets={presets}
                    onSelect={onRangeChange}
                  />
                </div>
              </div>
            )}
            <div className="overflow-x-auto">
              <CalendarPrimitive
                mode="range"
                selected={range}
                onSelect={onRangeChange}
                month={month}
                onMonthChange={setMonth}
                numberOfMonths={2}
                disabled={disabledDays}
                disableNavigation={disableNavigation}
                enableYearNavigation={enableYearNavigation}
                locale={locale}
                initialFocus
                classNames={{
                  months:
                    'flex flex-row divide-x divide-gray-200 dark:divide-gray-800 overflow-x-auto',
                }}
                {...props}
                fromDate={props.fromDate ?? props.fromDay}
                toDate={props.toDate ?? props.toDay}
                id={undefined}
              />
              {showTimePicker && (
                <div className="flex items-center justify-evenly gap-x-3 border-t border-line p-3">
                  <div className="flex flex-1 items-center gap-x-2">
                    <span className="text-ink-muted">
                      {translations?.start ?? 'Start'}:
                    </span>
                    <TimeInput
                      locale={locale.code}
                      value={startTime}
                      onChange={(v) => onTimeChange(v, 'start')}
                      aria-label="Start date time"
                      isDisabled={!range?.from}
                      isRequired={props.required}
                    />
                  </div>
                  <MinusIcon
                    aria-hidden
                    className="size-4 shrink-0 text-gray-400"
                  />
                  <div className="flex flex-1 items-center gap-x-2">
                    <span className="text-ink-muted">
                      {translations?.end ?? 'End'}:
                    </span>
                    <TimeInput
                      locale={locale.code}
                      value={endTime}
                      onChange={(v) => onTimeChange(v, 'end')}
                      aria-label="End date time"
                      isDisabled={!range?.to}
                      isRequired={props.required}
                    />
                  </div>
                </div>
              )}
              <div className="border-t border-gray-200 p-3 sm:flex sm:items-center sm:justify-between dark:border-gray-800">
                <p className="tabular-nums text-ink">
                  <span className="text-gray-700 dark:text-gray-300">
                    {translations?.range ?? 'Range'}:
                  </span>{' '}
                  <span className="font-medium">{displayRange}</span>
                </p>
                <div className="mt-2 flex items-center gap-x-2 sm:mt-0">
                  <Button
                    variant="secondary"
                    className="h-8 w-full sm:w-fit"
                    type="button"
                    onClick={onCancel}
                  >
                    {translations?.cancel ?? 'Cancel'}
                  </Button>
                  <Button
                    variant="primary"
                    className="h-8 w-full sm:w-fit"
                    type="button"
                    onClick={onApply}
                  >
                    {translations?.apply ?? 'Apply'}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </CalendarPopover>
    </Popover>
  )
}

//#region Preset Validation
// ============================================================================

function validatePresets(
  presets: readonly (DateRangePreset | DatePreset)[],
  rules: CalendarProps
) {
  const {
    fromDate,
    fromDay,
    fromMonth,
    fromYear,
    toDate,
    toDay,
    toMonth,
    toYear,
  } = rules

  // Match DayPicker's navigation boundary precedence.
  const first = fromMonth
    ? startOfMonth(fromMonth)
    : fromYear !== undefined
      ? new Date(fromYear, 0, 1)
      : (fromDate ?? fromDay)
  const last = toMonth
    ? endOfMonth(toMonth)
    : toYear !== undefined
      ? new Date(toYear, 11, 31)
      : (toDate ?? toDay)
  const minimum = first && startOfDay(first).getTime()
  const maximum = last && startOfDay(last).getTime()

  for (const preset of presets) {
    const dates =
      'date' in preset
        ? [preset.date]
        : [preset.dateRange.from, preset.dateRange.to]

    for (const date of dates) {
      if (!date) continue
      const day = startOfDay(date).getTime()
      if (
        !Number.isFinite(day) ||
        (minimum !== undefined && day < minimum) ||
        (maximum !== undefined && day > maximum)
      ) {
        throw new Error(
          `Preset "${preset.label}" is outside the calendar bounds.`
        )
      }
    }
  }
}

//#region Types & Exports
// ============================================================================

type SingleDatePickerProps = {
  presets?: DatePreset[]
  defaultValue?: Date
  value?: Date
  onChange?: (date: Date | undefined) => void
} & PickerProps

const DatePicker = ({ presets, ...props }: SingleDatePickerProps) => {
  if (presets) {
    validatePresets(presets, props)
  }

  return (
    <SingleDatePicker
      presets={presets}
      {...props}
      controlled={'value' in props}
    />
  )
}

DatePicker.displayName = 'DatePicker'

type RangeDatePickerProps = {
  presets?: DateRangePreset[]
  defaultValue?: DateRange
  value?: DateRange
  onChange?: (dateRange: DateRange | undefined) => void
} & PickerProps

const DateRangePicker = ({ presets, ...props }: RangeDatePickerProps) => {
  if (presets) {
    validatePresets(presets, props)
  }

  return (
    <RangeDatePicker
      presets={presets}
      {...props}
      controlled={'value' in props}
    />
  )
}

DateRangePicker.displayName = 'DateRangePicker'

export {
  DatePicker,
  DateRangePicker,
  type DatePreset,
  type DateRange,
  type DateRangePreset,
}

'use client'

// Tremor Raw BarList [v0.1.0]

import React from 'react'

import { cn as cx } from 'tailwind-variants'
import { focusRing } from './control-styles'

type Bar<T> = T & {
  key?: string
  href?: string
  value: number
  name: string
}

interface BarListProps<
  T = unknown,
> extends React.HTMLAttributes<HTMLDivElement> {
  data: Bar<T>[]
  valueFormatter?: (value: number) => string
  showAnimation?: boolean
  onValueChange?: (payload: Bar<T>) => void
  sortOrder?: 'ascending' | 'descending' | 'none'
}

function BarListInner<T>(
  {
    data = [],
    valueFormatter = (value) => value.toString(),
    showAnimation = false,
    onValueChange,
    sortOrder = 'descending',
    className,
    ...props
  }: BarListProps<T>,
  forwardedRef: React.ForwardedRef<HTMLDivElement>
) {
  const sortedData = React.useMemo(() => {
    if (sortOrder === 'none') {
      return data
    }
    return [...data].sort((a, b) => {
      return sortOrder === 'ascending' ? a.value - b.value : b.value - a.value
    })
  }, [data, sortOrder])

  const widths = React.useMemo(() => {
    const maxValue = sortedData.reduce(
      (maximum, { value }) => Math.max(maximum, Math.abs(value)),
      0
    )
    return sortedData.map((item) =>
      item.value === 0
        ? 0
        : Math.max((Math.abs(item.value) / maxValue) * 100, 2)
    )
  }, [sortedData])

  const rowHeight = 'h-8'

  return (
    <div
      ref={forwardedRef}
      className={cx('flex justify-between space-x-6', className)}
      {...props}
    >
      <div className="relative w-full space-y-1.5">
        {sortedData.map((item, index) => (
          <div
            className={cx(
              'group relative flex w-full items-center rounded-sm',
              rowHeight,
              onValueChange && 'hover:bg-surface-hover'
            )}
            key={item.key ?? item.name}
          >
            <span
              aria-hidden
              className={cx(
                'absolute inset-y-0 start-0 rounded-sm bg-blue-200 dark:bg-blue-900',
                showAnimation &&
                  'transition-[width] duration-500 motion-reduce:transition-none'
              )}
              style={{ width: `${widths[index]}%` }}
            />
            {onValueChange && (
              <button
                aria-label={`Select ${item.name}`}
                className={cx(
                  'absolute inset-0 cursor-pointer rounded-sm',
                  focusRing
                )}
                onClick={() => onValueChange(item)}
                type="button"
              />
            )}
            {item.href ? (
              <a
                className={cx(
                  'relative z-10 mx-2 truncate rounded-sm text-sm text-ink hover:underline',
                  focusRing
                )}
                href={item.href}
                rel="noreferrer"
                target="_blank"
              >
                {item.name}
              </a>
            ) : (
              <span className="pointer-events-none relative mx-2 truncate text-sm text-ink">
                {item.name}
              </span>
            )}
          </div>
        ))}
      </div>
      <div>
        {sortedData.map((item, index) => (
          <div
            key={item.key ?? item.name}
            className={cx(
              'flex items-center justify-end',
              rowHeight,
              index === sortedData.length - 1 ? 'mb-0' : 'mb-1.5'
            )}
          >
            <p
              className={cx(
                // base
                'truncate whitespace-nowrap text-sm leading-none',
                // text color
                'text-ink'
              )}
            >
              {valueFormatter(item.value)}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}

BarListInner.displayName = 'BarList'

const BarList = React.forwardRef(BarListInner) as <T>(
  p: BarListProps<T> & { ref?: React.ForwardedRef<HTMLDivElement> }
) => ReturnType<typeof BarListInner>

export { BarList, type BarListProps }

// Tremor Raw ProgressBar [v0.0.1]

import React from 'react'
import { tv, type VariantProps } from 'tailwind-variants'

import { cn as cx } from 'tailwind-variants'

const progressBarVariants = tv({
  slots: {
    background: '',
    bar: '',
  },
  variants: {
    variant: {
      default: {
        background: 'bg-blue-200 dark:bg-blue-500/30',
        bar: 'bg-primary',
      },
      neutral: {
        background: 'bg-gray-200 dark:bg-gray-500/40',
        bar: 'bg-gray-500 dark:bg-gray-500',
      },
      warning: {
        background: 'bg-yellow-200 dark:bg-yellow-500/30',
        bar: 'bg-yellow-500 dark:bg-yellow-500',
      },
      error: {
        background: 'bg-red-200 dark:bg-red-500/30',
        bar: 'bg-red-500 dark:bg-red-500',
      },
      success: {
        background: 'bg-emerald-200 dark:bg-emerald-500/30',
        bar: 'bg-emerald-500 dark:bg-emerald-500',
      },
    },
  },
  defaultVariants: {
    variant: 'default',
  },
})

interface ProgressBarProps
  extends
    React.HTMLProps<HTMLDivElement>,
    VariantProps<typeof progressBarVariants> {
  value?: number
  max?: number
  showAnimation?: boolean
  label?: string
}

const ProgressBar = React.forwardRef<HTMLDivElement, ProgressBarProps>(
  (
    {
      value = 0,
      max = 100,
      label,
      showAnimation = false,
      variant,
      className,
      ...props
    }: ProgressBarProps,
    forwardedRef
  ) => {
    const safeMax = Number.isFinite(max) && max > 0 ? max : 100
    const safeValue = Number.isFinite(value)
      ? Math.min(safeMax, Math.max(value, 0))
      : 0
    const { background, bar } = progressBarVariants({ variant })
    return (
      <div
        ref={forwardedRef}
        aria-label={label ?? 'Progress'}
        aria-valuemax={safeMax}
        aria-valuemin={0}
        aria-valuenow={safeValue}
        className={cx('flex w-full items-center', className)}
        role="progressbar"
        {...props}
      >
        <div
          className={cx(
            'relative flex h-2 w-full items-center rounded-full',
            background()
          )}
        >
          <div
            className={cx(
              'h-full flex-col rounded-full',
              bar(),
              showAnimation &&
                'transform-gpu transition-all duration-300 ease-in-out'
            )}
            style={{
              width: `${(safeValue / safeMax) * 100}%`,
            }}
          />
        </div>
        {label ? (
          <span
            className={cx(
              // base
              'ml-2 whitespace-nowrap text-sm font-medium leading-none',
              // text color
              'text-ink'
            )}
          >
            {label}
          </span>
        ) : null}
      </div>
    )
  }
)

ProgressBar.displayName = 'ProgressBar'

export { ProgressBar, progressBarVariants, type ProgressBarProps }

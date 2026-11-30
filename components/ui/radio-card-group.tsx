'use client'

// Tremor Raw Radio Card [v0.0.1]

import { Radio } from '@base-ui/react/radio'
import { RadioGroup as RadioGroupPrimitive } from '@base-ui/react/radio-group'
import React from 'react'

import { cn as cx } from 'tailwind-variants'
import type { StyledProps } from './control-styles'
import { focusInput, focusRing } from './control-styles'

const RadioCardGroup = React.forwardRef<
  HTMLDivElement,
  StyledProps<RadioGroupPrimitive.Props<string>>
>(({ className, ...props }, forwardedRef) => {
  return (
    <RadioGroupPrimitive
      ref={forwardedRef}
      className={cx('grid gap-2', className)}

      {...props}
    />
  )
})

RadioCardGroup.displayName = 'RadioCardGroup'

const RadioCardItem = React.forwardRef<
  React.ElementRef<typeof Radio.Root>,
  StyledProps<React.ComponentPropsWithoutRef<typeof Radio.Root>>
>(({ className, children, ...props }, forwardedRef) => {
  return (
    <Radio.Root
      ref={forwardedRef}
      className={cx(
        // base
        'group relative w-full rounded-md border p-4 text-left shadow-xs transition focus:outline-none',
        // background color
        'bg-surface-raised',
        // border color
        'border-line-strong',
        'data-checked:border-ring',
        '',
        // disabled
        'data-disabled:border-gray-100 dark:data-disabled:border-gray-800',
        'data-disabled:bg-gray-50 data-disabled:shadow-none dark:data-disabled:bg-gray-900',
        focusInput,
        className
      )}
      {...props}
    >
      {children}
    </Radio.Root>
  )
})

RadioCardItem.displayName = 'RadioCardItem'

const RadioCardIndicator = React.forwardRef<
  React.ElementRef<typeof Radio.Indicator>,
  StyledProps<React.ComponentPropsWithoutRef<typeof Radio.Indicator>>
>(({ className, ...props }, forwardedRef) => {
  return (
    <div
      className={cx(
        // base
        'relative flex size-4 shrink-0 appearance-none items-center justify-center rounded-full border shadow-xs outline-hidden',
        // border color
        'border-line-strong',
        // background color
        'bg-surface-raised',
        // checked
        'group-data-checked:border-0 group-data-checked:border-transparent group-data-checked:bg-primary',
        // disabled
        'group-data-disabled:border-gray-300 group-data-disabled:bg-gray-100 group-data-disabled:text-gray-400',
        'dark:group-data-disabled:border-gray-700 dark:group-data-disabled:bg-gray-800',
        // focus
        focusRing,
        className
      )}
    >
      <Radio.Indicator
        ref={forwardedRef}
        className={cx('flex items-center justify-center')}
        {...props}
      >
        <div
          className={cx(
            // base
            'size-1.5 shrink-0 rounded-full',
            // indicator
            'bg-white',
            // disabled
            'group-data-disabled:bg-gray-400 dark:group-data-disabled:bg-gray-500'
          )}
        />
      </Radio.Indicator>
    </div>
  )
})

RadioCardIndicator.displayName = 'RadioCardIndicator'

export { RadioCardGroup, RadioCardIndicator, RadioCardItem }

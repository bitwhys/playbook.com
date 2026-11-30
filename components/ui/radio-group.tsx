'use client'

// Tremor Raw RadioGroup [v0.0.1]

import { Radio } from '@base-ui/react/radio'
import { RadioGroup as RadioGroupPrimitive } from '@base-ui/react/radio-group'
import React from 'react'

import { cn as cx } from 'tailwind-variants'
import type { StyledProps } from './control-styles'
import { focusRing } from './control-styles'

const RadioGroup = React.forwardRef<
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

RadioGroup.displayName = 'RadioGroup'

const RadioGroupIndicator = React.forwardRef<
  React.ElementRef<typeof Radio.Indicator>,
  StyledProps<React.ComponentPropsWithoutRef<typeof Radio.Indicator>>
>(({ className, ...props }, forwardedRef) => {
  return (
    <Radio.Indicator
      ref={forwardedRef}
      className={cx('flex items-center justify-center', className)}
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
  )
})

RadioGroupIndicator.displayName = 'RadioGroupIndicator'

const RadioGroupItem = React.forwardRef<
  React.ElementRef<typeof Radio.Root>,
  StyledProps<React.ComponentPropsWithoutRef<typeof Radio.Root>>
>(({ className, ...props }, forwardedRef) => {
  return (
    <Radio.Root
      ref={forwardedRef}
      className={cx(
        'group relative flex size-4 appearance-none items-center justify-center outline-hidden',
        focusRing,
        className
      )}
      {...props}
    >
      <div
        className={cx(
          // base
          'flex size-4 shrink-0 items-center justify-center rounded-full border shadow-xs',
          // border color
          'border-line-strong',
          // background color
          'bg-surface-raised',
          // checked
          'group-data-checked:border-0 group-data-checked:border-transparent group-data-checked:bg-primary',
          // disabled
          'group-data-disabled:border',
          'group-data-disabled:border-gray-300 group-data-disabled:bg-gray-100 group-data-disabled:text-gray-400',
          'dark:group-data-disabled:border-gray-700 dark:group-data-disabled:bg-gray-800'
        )}
      >
        <RadioGroupIndicator />
      </div>
    </Radio.Root>
  )
})

RadioGroupItem.displayName = 'RadioGroupItem'

export { RadioGroup, RadioGroupItem }

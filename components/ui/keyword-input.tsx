// Tremor Raw Input [v1.0.2]
'use client'

import React from 'react'
import { cn as cx, tv, type VariantProps } from 'tailwind-variants'
import { focusInput, hasErrorInput } from './control-styles'

const inputStyles = tv({
  base: [
    // base
    'relative block w-full appearance-none rounded-md border px-2.5 py-2 shadow-xs outline-hidden transition sm:text-sm',
    // border color
    'border-line-strong',
    // text color
    'text-ink',
    // placeholder color
    'placeholder:text-ink-placeholder',
    // background color
    'bg-surface-raised',
    // disabled
    'disabled:border-gray-300 disabled:bg-gray-100 disabled:text-gray-400',
    'dark:disabled:border-gray-700 dark:disabled:bg-gray-800 dark:disabled:text-gray-500',
    // focus
    focusInput,
    // invalid (optional)
    // "dark:aria-invalid:ring-red-400/20 aria-invalid:ring-2 aria-invalid:ring-red-200 aria-invalid:border-red-500 invalid:ring-2 invalid:ring-red-200 invalid:border-red-500"
    // remove search cancel button (optional)
    '[&::--webkit-search-cancel-button]:hidden [&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden',
  ],
  variants: {
    hasError: {
      true: hasErrorInput,
    },
  },
})

interface InputProps
  extends
    React.InputHTMLAttributes<HTMLInputElement>,
    VariantProps<typeof inputStyles> {
  inputClassName?: string
}

const KeywordInput = React.forwardRef<HTMLInputElement, InputProps>(
  (
    { className, inputClassName, hasError, type, ...props }: InputProps,
    forwardedRef
  ) => {
    return (
      <div className={cx('relative w-full', className)}>
        <input
          ref={forwardedRef}
          type={type}
          aria-invalid={hasError || undefined}
          className={cx(
            'block ps-8',
            inputStyles({ hasError }),
            inputClassName
          )}
          {...props}
        />
        <div className="pointer-events-none absolute inset-y-0 start-0 flex items-center ps-3">
          <span
            className="size-2 rounded-xs bg-rose-600 dark:bg-rose-500"
            aria-hidden="true"
          />
        </div>
      </div>
    )
  }
)

KeywordInput.displayName = 'KeywordInput'

export { inputStyles, KeywordInput, type InputProps }

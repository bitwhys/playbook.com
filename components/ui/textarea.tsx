// Tremor Raw Textarea [v0.0.1]

import React from 'react'

import { cn as cx } from 'tailwind-variants'
import { focusInput, hasErrorInput } from './control-styles'

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  hasError?: boolean
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, hasError, ...props }: TextareaProps, forwardedRef) => {
    return (
      <textarea
        ref={forwardedRef}
        className={cx(
          // base
          'flex min-h-16 w-full rounded-md border px-3 py-1.5 shadow-xs outline-hidden transition-colors sm:text-sm',
          // text color
          'text-ink',
          // border color
          'border-line-strong',
          // background color
          'bg-surface-raised',
          // placeholder color
          'placeholder:text-ink-placeholder',
          // disabled
          'disabled:border-gray-300 disabled:bg-gray-100 disabled:text-gray-300',
          'dark:disabled:border-gray-700 dark:disabled:bg-gray-800 dark:disabled:text-gray-500',
          // focus
          focusInput,
          // error
          hasError ? hasErrorInput : '',
          // invalid (optional)
          // "dark:aria-invalid:ring-red-400/20 aria-invalid:ring-2 aria-invalid:ring-red-200 aria-invalid:border-red-500 invalid:ring-2 invalid:ring-red-200 invalid:border-red-500"
          className
        )}

        {...props}
      />
    )
  }
)
Textarea.displayName = 'Textarea'

export { Textarea, type TextareaProps }

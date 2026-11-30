// Tremor Raw Divider [v0.0.0]

import React from 'react'

import { cn as cx } from 'tailwind-variants'

type DividerProps = React.ComponentPropsWithoutRef<'div'>

const Divider = React.forwardRef<HTMLDivElement, DividerProps>(
  ({ className, children, ...props }, forwardedRef) => (
    <div
      ref={forwardedRef}
      className={cx(
        // base
        'mx-auto my-6 flex w-full items-center justify-between gap-3 text-sm',
        // text color
        'text-ink-muted',
        className
      )}

      {...props}
    >
      {children ? (
        <>
          <div
            className={cx(
              // base
              'h-px w-full',
              // background color
              'bg-surface-sunken'
            )}
          />
          <div className="whitespace-nowrap text-inherit">{children}</div>
          <div
            className={cx(
              // base
              'h-px w-full',
              // background color
              'bg-surface-sunken'
            )}
          />
        </>
      ) : (
        <div
          className={cx(
            // base
            'h-px w-full',
            // backround color
            'bg-surface-sunken'
          )}
        />
      )}
    </div>
  )
)

Divider.displayName = 'Divider'

export { Divider }

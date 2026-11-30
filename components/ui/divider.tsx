// Tremor Raw Divider [v0.0.0]

import React from "react"

import { cn } from "tailwind-variants"

type DividerProps = React.ComponentPropsWithoutRef<"div">

const Divider = React.forwardRef<HTMLDivElement, DividerProps>(
  ({ className, children, ...props }, forwardedRef) => (
    <div
      ref={forwardedRef}
      className={cn(
        // base
        "mx-auto my-6 flex w-full items-center justify-between gap-3 text-sm",
        // text color
        "text-ink-muted",
        className,
      )}
      {...props}
    >
      {children ? (
        <>
          <div
            className={cn(
              // base
              "h-px w-full",
              // background color
              "bg-surface-sunken",
            )}
          />
          <div className="whitespace-nowrap text-inherit">{children}</div>
          <div
            className={cn(
              // base
              "h-px w-full",
              // background color
              "bg-surface-sunken",
            )}
          />
        </>
      ) : (
        <div
          className={cn(
            // base
            "h-px w-full",
            // backround color
            "bg-surface-sunken",
          )}
        />
      )}
    </div>
  ),
)

Divider.displayName = "Divider"

export { Divider }

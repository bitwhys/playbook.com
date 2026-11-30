"use client"

import * as React from "react"
import { cn } from "tailwind-variants"
import { focusRing } from "./control-styles"
import { Popover, PopoverAnchor, PopoverContent } from "./popover"

const shortcutStyles = cn(
  "hidden h-6 select-none items-center justify-center rounded-md bg-ink-inverse/15 px-2 font-mono text-xs text-ink-inverse/70 ring-1 ring-inset ring-ink-inverse/20 transition sm:flex",
)

interface CommandBarProps extends React.PropsWithChildren {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  defaultOpen?: boolean
  disableAutoFocus?: boolean
}

const CommandBar = ({
  open,
  onOpenChange,
  defaultOpen = false,
  disableAutoFocus = true,
  children,
}: CommandBarProps) => {
  return (
    <Popover open={open} onOpenChange={onOpenChange} defaultOpen={defaultOpen}>
      <PopoverAnchor className="pointer-events-none fixed inset-x-0 bottom-12 mx-auto w-fit" />
      <PopoverContent
        aria-label="Selection actions"
        className="border-0 bg-transparent p-0 shadow-none"
        initialFocus={!disableAutoFocus}
        side="top"
        sideOffset={0}
      >
        {children}
      </PopoverContent>
    </Popover>
  )
}
CommandBar.displayName = "CommandBar"

const CommandBarValue = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<"div">
>(({ className, ...props }, ref) => {
  return (
    <div
      ref={ref}
      className={cn(
        "px-3 py-2.5 text-sm tabular-nums text-ink-inverse/80",
        className,
      )}
      {...props}
    />
  )
})
CommandBarValue.displayName = "CommandBar.Value"

const CommandBarBar = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<"div">
>(({ className, ...props }, ref) => {
  return (
    <div
      ref={ref}
      className={cn(
        "relative flex items-center rounded-lg bg-ink px-1 shadow-lg shadow-black/30 dark:ring-1 dark:ring-white/10",
        className,
      )}
      {...props}
    />
  )
})
CommandBarBar.displayName = "CommandBarBar"

const CommandBarSeperator = React.forwardRef<
  HTMLDivElement,
  Omit<React.ComponentPropsWithoutRef<"div">, "children">
>(({ className, ...props }, ref) => {
  return (
    <div
      ref={ref}
      className={cn("h-4 w-px bg-gray-700", className)}
      {...props}
    />
  )
})
CommandBarSeperator.displayName = "CommandBar.Seperator"

interface CommandProps
  extends Omit<
    React.ComponentPropsWithoutRef<"button">,
    "children" | "onClick"
  > {
  action: () => void | Promise<void>
  label: string
  shortcut: { shortcut: string; label?: string }
}

const CommandBarCommand = React.forwardRef<HTMLButtonElement, CommandProps>(
  (
    {
      className,
      type = "button",
      label,
      action,
      shortcut,
      disabled,
      ...props
    }: CommandProps,
    ref,
  ) => {
    React.useEffect(() => {
      const handleKeyDown = (event: KeyboardEvent) => {
        if (
          event.key === shortcut.shortcut &&
          !event.defaultPrevented &&
          !event.repeat &&
          !event.altKey &&
          !event.ctrlKey &&
          !event.metaKey &&
          !(
            event.target instanceof HTMLElement &&
            event.target.closest(
              'input, textarea, select, [contenteditable]:not([contenteditable="false"])',
            )
          )
        ) {
          event.preventDefault()
          event.stopPropagation()
          action()
        }
      }

      if (!disabled) {
        document.addEventListener("keydown", handleKeyDown)
      }

      return () => {
        document.removeEventListener("keydown", handleKeyDown)
      }
    }, [action, shortcut, disabled])

    return (
      <span
        className={cn(
          "flex items-center gap-x-2 rounded-lg bg-ink p-1 text-base font-medium text-ink-inverse outline-hidden transition focus:z-10 sm:text-sm",
          "sm:last-of-type:-mr-1",
          className,
        )}
      >
        <button
          ref={ref}
          type={type}
          aria-keyshortcuts={shortcut.shortcut}
          onClick={action}
          disabled={disabled}
          className={cn(
            // base
            "flex items-center gap-x-2 rounded-md px-1 py-1 hover:bg-ink-inverse/15",
            // focus
            "focus-visible:bg-ink-inverse/15 focus-visible:hover:bg-ink-inverse/15",
            "disabled:text-ink-inverse/50",
            focusRing,
          )}
          {...props}
        >
          <span>{label}</span>
          <span aria-hidden className={shortcutStyles}>
            {shortcut.label
              ? shortcut.label.toUpperCase()
              : shortcut.shortcut.toUpperCase()}
          </span>
        </button>
      </span>
    )
  },
)
CommandBarCommand.displayName = "CommandBar.Command"

export {
  CommandBar,
  CommandBarBar,
  CommandBarCommand,
  CommandBarSeperator,
  CommandBarValue,
}

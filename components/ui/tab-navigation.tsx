"use client"

// Adapted from Tremor Raw TabNavigation [v0.0.1].
import { NavigationMenu } from "@base-ui/react/navigation-menu"
import { cn } from "tailwind-variants"
import { focusRing, type StyledProps } from "./control-styles"

export function TabNavigation({
  className,
  children,
  ...props
}: StyledProps<NavigationMenu.Root.Props>) {
  return (
    <NavigationMenu.Root {...props}>
      <NavigationMenu.List
        className={cn(
          "flex items-center overflow-x-auto whitespace-nowrap border-b border-line",
          className,
        )}
      >
        {children}
      </NavigationMenu.List>
    </NavigationMenu.Root>
  )
}

export function TabNavigationLink({
  className,
  disabled,
  onClick,
  ...props
}: StyledProps<NavigationMenu.Link.Props> & { disabled?: boolean }) {
  return (
    <NavigationMenu.Item className="flex shrink-0">
      <NavigationMenu.Link
        {...props}
        aria-disabled={disabled || undefined}
        className={cn(
          "flex items-center justify-center whitespace-nowrap border-b-2 border-transparent px-3 pb-2 text-sm font-medium text-ink-muted transition-colors hover:border-line-strong hover:text-ink data-active:border-ink data-active:text-ink aria-disabled:opacity-50",
          focusRing,
          className,
        )}
        onClick={event => {
          if (disabled) event.preventDefault()
          else onClick?.(event)
        }}
        tabIndex={disabled ? -1 : props.tabIndex}
      />
    </NavigationMenu.Item>
  )
}

"use client"

// Tremor Raw Select [v0.0.2]

import { Select as SelectPrimitives } from "@base-ui/react/select"
import {
  CaretDownIcon,
  CaretUpDownIcon,
  CaretUpIcon,
  CheckIcon,
} from "@phosphor-icons/react"
import React from "react"

import { cn } from "tailwind-variants"
import type { StyledProps } from "./control-styles"
import { focusInput, hasErrorInput } from "./control-styles"

/** Provide items to resolve labels for values before the listbox opens. */
const Select = SelectPrimitives.Root

const SelectGroup = SelectPrimitives.Group
SelectGroup.displayName = "SelectGroup"

const SelectValue = SelectPrimitives.Value
SelectValue.displayName = "SelectValue"

const selectTriggerStyles = [
  cn(
    // base
    "group/trigger flex w-full select-none items-center justify-between gap-2 truncate rounded-md border px-3 py-2 shadow-xs outline-hidden transition text-base sm:text-sm",
    // border color
    "border-line-strong",
    // text color
    "text-ink",
    // placeholder
    "data-placeholder:text-gray-500 dark:data-placeholder:text-gray-500",
    // background color
    "bg-surface-raised",
    // hover
    "hover:bg-gray-50 dark:hover:bg-gray-950/50",
    // disabled
    "data-disabled:bg-gray-100 data-disabled:text-gray-400",
    "dark:data-disabled:border-gray-700 dark:data-disabled:bg-gray-800 dark:data-disabled:text-gray-500",
    focusInput,
    // invalid (optional)
    // "dark:aria-invalid:ring-red-400/20 aria-invalid:ring-2 aria-invalid:ring-red-200 aria-invalid:border-red-500 invalid:ring-2 invalid:ring-red-200 invalid:border-red-500"
  ),
]

const SelectTrigger = React.forwardRef<
  React.ElementRef<typeof SelectPrimitives.Trigger>,
  StyledProps<
    React.ComponentPropsWithoutRef<typeof SelectPrimitives.Trigger>
  > & {
    hasError?: boolean
  }
>(({ className, hasError, children, ...props }, forwardedRef) => {
  return (
    <SelectPrimitives.Trigger
      ref={forwardedRef}
      className={cn(
        selectTriggerStyles,
        hasError ? hasErrorInput : "",
        className,
      )}
      {...props}
    >
      <span className="truncate">{children}</span>
      <SelectPrimitives.Icon>
        <CaretUpDownIcon
          className={cn(
            // base
            "size-4 shrink-0",
            // text color
            "text-ink-placeholder",
            // disabled
            "group-data-disabled/trigger:text-gray-300 dark:group-data-disabled/trigger:text-gray-600",
          )}
        />
      </SelectPrimitives.Icon>
    </SelectPrimitives.Trigger>
  )
})

SelectTrigger.displayName = "SelectTrigger"

const SelectScrollUpButton = React.forwardRef<
  React.ElementRef<typeof SelectPrimitives.ScrollUpArrow>,
  StyledProps<
    React.ComponentPropsWithoutRef<typeof SelectPrimitives.ScrollUpArrow>
  >
>(({ className, ...props }, forwardedRef) => (
  <SelectPrimitives.ScrollUpArrow
    ref={forwardedRef}
    className={cn(
      "flex cursor-default items-center justify-center py-1",
      className,
    )}
    {...props}
  >
    <CaretUpIcon className="size-3 shrink-0" aria-hidden="true" />
  </SelectPrimitives.ScrollUpArrow>
))
SelectScrollUpButton.displayName = SelectPrimitives.ScrollUpArrow.displayName

const SelectScrollDownButton = React.forwardRef<
  React.ElementRef<typeof SelectPrimitives.ScrollDownArrow>,
  StyledProps<
    React.ComponentPropsWithoutRef<typeof SelectPrimitives.ScrollDownArrow>
  >
>(({ className, ...props }, forwardedRef) => (
  <SelectPrimitives.ScrollDownArrow
    ref={forwardedRef}
    className={cn(
      "flex cursor-default items-center justify-center py-1",
      className,
    )}
    {...props}
  >
    <CaretDownIcon className="size-3 shrink-0" aria-hidden="true" />
  </SelectPrimitives.ScrollDownArrow>
))
SelectScrollDownButton.displayName =
  SelectPrimitives.ScrollDownArrow.displayName

const SelectContent = React.forwardRef<
  HTMLDivElement,
  StyledProps<SelectPrimitives.Popup.Props> & {
    position?: "popper" | "item-aligned"
    side?: SelectPrimitives.Positioner.Props["side"]
    align?: SelectPrimitives.Positioner.Props["align"]
    sideOffset?: SelectPrimitives.Positioner.Props["sideOffset"]
    alignOffset?: SelectPrimitives.Positioner.Props["alignOffset"]
    collisionPadding?: SelectPrimitives.Positioner.Props["collisionPadding"]
  }
>(
  (
    {
      className,
      position = "popper",
      children,
      side,
      align,
      alignOffset,
      sideOffset = 8,
      collisionPadding = 10,
      ...props
    },
    forwardedRef,
  ) => (
    <SelectPrimitives.Portal>
      <SelectPrimitives.Positioner
        align={align}
        alignItemWithTrigger={position === "item-aligned"}
        alignOffset={alignOffset}
        className="z-50"
        collisionPadding={collisionPadding}
        side={side}
        sideOffset={sideOffset}
      >
        <SelectPrimitives.Popup
          {...props}
          ref={forwardedRef}
          className={cn(
            "min-w-(--anchor-width) max-w-[95vw] overflow-hidden rounded-md border border-line bg-surface-raised text-ink shadow-xl transition-opacity data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none",
            className,
          )}
        >
          <SelectScrollUpButton />
          <SelectPrimitives.List className="max-h-(--available-height) overflow-y-auto p-1">
            {children}
          </SelectPrimitives.List>
          <SelectScrollDownButton />
        </SelectPrimitives.Popup>
      </SelectPrimitives.Positioner>
    </SelectPrimitives.Portal>
  ),
)

SelectContent.displayName = "SelectContent"

const SelectGroupLabel = React.forwardRef<
  React.ElementRef<typeof SelectPrimitives.GroupLabel>,
  StyledProps<
    React.ComponentPropsWithoutRef<typeof SelectPrimitives.GroupLabel>
  >
>(({ className, ...props }, forwardedRef) => (
  <SelectPrimitives.GroupLabel
    ref={forwardedRef}
    className={cn(
      // base
      "px-3 py-2 text-xs font-medium tracking-wide",
      // text color
      "text-ink-muted",
      className,
    )}
    {...props}
  />
))

SelectGroupLabel.displayName = "SelectGroupLabel"

const SelectItem = React.forwardRef<
  React.ElementRef<typeof SelectPrimitives.Item>,
  StyledProps<React.ComponentPropsWithoutRef<typeof SelectPrimitives.Item>>
>(({ className, children, ...props }, forwardedRef) => {
  return (
    <SelectPrimitives.Item
      ref={forwardedRef}
      className={cn(
        // base
        "grid cursor-pointer grid-cols-[1fr_20px] gap-x-2 rounded-sm px-3 py-2 outline-hidden transition-colors data-selected:font-semibold sm:text-sm",
        // text color
        "text-ink",
        // disabled
        "data-disabled:pointer-events-none data-disabled:text-gray-400 data-disabled:hover:bg-none dark:data-disabled:text-gray-600",
        // focus
        "focus-visible:bg-gray-100 dark:focus-visible:bg-gray-900",
        // hover
        "hover:bg-gray-100 dark:hover:bg-gray-900",
        className,
      )}
      {...props}
    >
      <SelectPrimitives.ItemText className="flex-1 truncate">
        {children}
      </SelectPrimitives.ItemText>
      <SelectPrimitives.ItemIndicator>
        <CheckIcon
          className="size-5 shrink-0 text-gray-800 dark:text-gray-200"
          aria-hidden="true"
        />
      </SelectPrimitives.ItemIndicator>
    </SelectPrimitives.Item>
  )
})

SelectItem.displayName = "SelectItem"

const SelectSeparator = React.forwardRef<
  React.ElementRef<typeof SelectPrimitives.Separator>,
  StyledProps<React.ComponentPropsWithoutRef<typeof SelectPrimitives.Separator>>
>(({ className, ...props }, forwardedRef) => (
  <SelectPrimitives.Separator
    ref={forwardedRef}
    className={cn(
      // base
      "-mx-1 my-1 h-px",
      // background color
      "bg-gray-300 dark:bg-gray-700",
      className,
    )}
    {...props}
  />
))

SelectSeparator.displayName = "SelectSeparator"

export {
  Select,
  SelectContent,
  SelectGroup,
  SelectGroupLabel,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
}

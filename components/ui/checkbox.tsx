"use client"

// Adapted from Tremor Raw Checkbox [v0.0.0].
import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox"
import { CheckIcon, MinusIcon } from "@phosphor-icons/react"
import { cn } from "tailwind-variants"
import { focusRing, type StyledProps } from "./control-styles"

export type CheckboxProps = Omit<
  StyledProps<CheckboxPrimitive.Root.Props>,
  "checked" | "defaultChecked"
> & {
  checked?: boolean | "indeterminate"
  defaultChecked?: boolean
}

export function Checkbox({
  checked,
  indeterminate = checked === "indeterminate",
  className,
  ...props
}: CheckboxProps) {
  return (
    <CheckboxPrimitive.Root
      {...props}
      checked={checked === "indeterminate" ? false : checked}
      className={cn(
        "inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-sm border border-line-strong bg-surface-raised shadow-xs data-checked:border-primary data-checked:bg-primary data-indeterminate:border-primary data-indeterminate:bg-primary data-disabled:cursor-not-allowed data-disabled:opacity-50",
        focusRing,
        className,
      )}
      data-slot="checkbox"
      indeterminate={indeterminate}
    >
      <CheckboxPrimitive.Indicator className="group/indicator flex items-center justify-center text-primary-foreground">
        <CheckIcon
          aria-hidden
          className="size-3 group-data-indeterminate/indicator:hidden"
          weight="bold"
        />
        <MinusIcon
          aria-hidden
          className="hidden size-3 group-data-indeterminate/indicator:block"
          weight="bold"
        />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}

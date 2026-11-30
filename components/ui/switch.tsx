"use client"

import { Switch as SwitchPrimitive } from "@base-ui/react/switch"
import { cn } from "tailwind-variants"

export type SwitchProps = SwitchPrimitive.Root.Props & {
  size?: "default" | "small"
}

export function Switch({ className, size = "default", ...props }: SwitchProps) {
  return (
    <SwitchPrimitive.Root
      {...props}
      className={state =>
        cn(
          "inline-flex shrink-0 cursor-pointer items-center rounded-full bg-surface-sunken p-0.5 ring-1 ring-line ring-inset transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-checked:bg-primary data-disabled:cursor-not-allowed data-disabled:opacity-50",
          size === "small" ? "h-4 w-7" : "h-5 w-9",
          typeof className === "function" ? className(state) : className,
        )
      }
      data-slot="switch"
    >
      <SwitchPrimitive.Thumb
        className={cn(
          "pointer-events-none block rounded-full bg-surface-raised shadow-sm transition-transform data-checked:bg-primary-foreground motion-reduce:transition-none",
          size === "small"
            ? "size-3 data-checked:translate-x-3 rtl:data-checked:-translate-x-3"
            : "size-4 data-checked:translate-x-4 rtl:data-checked:-translate-x-4",
        )}
        data-slot="switch-thumb"
      />
    </SwitchPrimitive.Root>
  )
}

export { SwitchPrimitive }

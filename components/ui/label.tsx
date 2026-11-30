"use client"

import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import type React from "react"
import { cn } from "tailwind-variants"

export function Label({
  className,
  disabled,
  render,
  ...props
}: useRender.ComponentProps<"label"> & {
  disabled?: boolean
}): React.ReactElement {
  const defaultProps = {
    className: cn(
      "inline-flex items-center gap-2 font-medium text-sm/5 text-ink",
      disabled && "cursor-not-allowed text-ink-disabled",
      className,
    ),
    "aria-disabled": disabled || undefined,
    "data-slot": "label",
  }

  return useRender({
    defaultTagName: "label",
    props: mergeProps<"label">(defaultProps, props),
    render,
  })
}

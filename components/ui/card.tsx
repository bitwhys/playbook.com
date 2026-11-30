"use client"

// Adapted from Tremor Raw Card [v0.0.1].
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cn } from "tailwind-variants"

export type CardProps = useRender.ComponentProps<"div">

export function Card({ className, render, ...props }: CardProps) {
  const defaultProps = {
    className: cn(
      "relative w-full rounded-lg border border-line bg-surface-raised p-6 text-left shadow-xs",
      className,
    ),
    "data-slot": "card",
  }

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(defaultProps, props),
    render,
  })
}

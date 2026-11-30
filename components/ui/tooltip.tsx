"use client"

// Adapted from Tremor Raw Tooltip [v0.0.1].
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip"
import { useRender } from "@base-ui/react/use-render"
import type { MouseEventHandler, ReactNode } from "react"
import { cn } from "tailwind-variants"
import type { StyledProps } from "./control-styles"

export type TooltipProps = Omit<
  StyledProps<TooltipPrimitive.Popup.Props>,
  "content" | "onClick"
> &
  Pick<
    TooltipPrimitive.Root.Props,
    "open" | "defaultOpen" | "onOpenChange" | "disableHoverablePopup"
  > &
  Pick<
    TooltipPrimitive.Positioner.Props,
    "side" | "sideOffset" | "align" | "alignOffset" | "collisionPadding"
  > & {
    content: ReactNode
    onClick?: MouseEventHandler<HTMLButtonElement>
    delayDuration?: number
    showArrow?: boolean
    renderTrigger?: useRender.ComponentProps<"button">["render"]
  }

export function Tooltip({
  align = "center",
  alignOffset,
  children,
  className,
  collisionPadding,
  content,
  defaultOpen,
  delayDuration,
  disableHoverablePopup,
  onClick,
  onOpenChange,
  open,
  renderTrigger,
  showArrow = true,
  side,
  sideOffset = 10,
  ...props
}: TooltipProps) {
  return (
    <TooltipPrimitive.Provider delay={150}>
      <TooltipPrimitive.Root
        defaultOpen={defaultOpen}
        disableHoverablePopup={disableHoverablePopup}
        onOpenChange={onOpenChange}
        open={open}
      >
        <TooltipPrimitive.Trigger
          delay={delayDuration}
          onClick={onClick}
          render={renderTrigger}
        >
          {children}
        </TooltipPrimitive.Trigger>
        <TooltipPrimitive.Portal>
          <TooltipPrimitive.Positioner
            align={align}
            alignOffset={alignOffset}
            className="z-60"
            collisionPadding={collisionPadding}
            side={side}
            sideOffset={sideOffset}
          >
            <TooltipPrimitive.Popup
              {...props}
              className={cn(
                "max-w-60 select-none rounded-md bg-ink px-2.5 py-1.5 text-sm leading-5 text-ink-inverse shadow-md transition-opacity data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none",
                className,
              )}
              data-slot="tooltip-content"
            >
              {content}
              {showArrow && (
                <TooltipPrimitive.Arrow className="flex data-[side=bottom]:-top-1.5 data-[side=bottom]:rotate-180 data-[side=left]:-right-2 data-[side=left]:-rotate-90 data-[side=right]:-left-2 data-[side=right]:rotate-90 data-[side=top]:-bottom-1.5">
                  <svg
                    aria-hidden
                    width="12"
                    height="6"
                    viewBox="0 0 12 6"
                    className="fill-ink"
                  >
                    <path d="M0 0h12L6 6Z" />
                  </svg>
                </TooltipPrimitive.Arrow>
              )}
            </TooltipPrimitive.Popup>
          </TooltipPrimitive.Positioner>
        </TooltipPrimitive.Portal>
      </TooltipPrimitive.Root>
    </TooltipPrimitive.Provider>
  )
}

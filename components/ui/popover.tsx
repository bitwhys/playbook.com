"use client"

// Adapted from Tremor Raw Popover [v0.0.2].
import { Popover as PopoverPrimitive } from "@base-ui/react/popover"
import { useRender } from "@base-ui/react/use-render"
import { createContext, useContext, useState } from "react"
import { cn } from "tailwind-variants"
import type { StyledProps } from "./control-styles"

type AnchorContext = {
  anchor: HTMLElement | null
  setAnchor: (element: HTMLElement | null) => void
}

const PopoverAnchorContext = createContext<AnchorContext | null>(null)

export function Popover(props: PopoverPrimitive.Root.Props) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)

  return (
    <PopoverAnchorContext.Provider value={{ anchor, setAnchor }}>
      <PopoverPrimitive.Root {...props} />
    </PopoverAnchorContext.Provider>
  )
}

export const PopoverClose = PopoverPrimitive.Close
export const PopoverTrigger = PopoverPrimitive.Trigger

export function PopoverAnchor({
  render,
  ...props
}: useRender.ComponentProps<"div">) {
  const setAnchor = useContext(PopoverAnchorContext)?.setAnchor

  return useRender({
    defaultTagName: "div",
    props,
    ref: setAnchor,
    render,
  })
}

type Positioning = Pick<
  PopoverPrimitive.Positioner.Props,
  "side" | "sideOffset" | "align" | "alignOffset" | "collisionPadding"
>

export type PopoverContentProps = StyledProps<PopoverPrimitive.Popup.Props> &
  Positioning & {
    anchor?: PopoverPrimitive.Positioner.Props["anchor"]
  }

export function PopoverContent({
  align,
  alignOffset,
  anchor,
  className,
  collisionPadding = 8,
  side,
  sideOffset = 8,
  ...props
}: PopoverContentProps) {
  const defaultAnchor = useContext(PopoverAnchorContext)?.anchor

  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Positioner
        align={align}
        alignOffset={alignOffset}
        anchor={anchor ?? defaultAnchor}
        className="z-50"
        collisionPadding={collisionPadding}
        side={side}
        sideOffset={sideOffset}
      >
        <PopoverPrimitive.Popup
          {...props}
          className={cn(
            "max-w-[calc(100vw-1rem)] origin-(--transform-origin) rounded-md border border-line bg-surface-raised p-4 text-ink shadow-lg outline-none transition-[opacity,scale] data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 motion-reduce:transition-none",
            className,
          )}
          data-slot="popover-content"
        />
      </PopoverPrimitive.Positioner>
    </PopoverPrimitive.Portal>
  )
}

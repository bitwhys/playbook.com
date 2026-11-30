"use client"

// Adapted from Tremor Raw Slider [v0.0.0].
import { Slider as SliderPrimitive } from "@base-ui/react/slider"
import { cn } from "tailwind-variants"
import { focusRing, type StyledProps } from "./control-styles"

type SliderValue = number | readonly number[]

export type SliderProps<Value extends SliderValue = number> = StyledProps<
  SliderPrimitive.Root.Props<Value>
> & {
  ariaLabelThumb?: string
  getAriaLabel?: (index: number) => string
  minStepsBetweenThumbs?: number
  onValueCommit?: SliderPrimitive.Root.Props<Value>["onValueCommitted"]
}

export function Slider<Value extends SliderValue = number>({
  ariaLabelThumb,
  className,
  defaultValue,
  getAriaLabel,
  minStepsBetweenThumbs,
  minStepsBetweenValues = minStepsBetweenThumbs,
  onValueCommit,
  onValueCommitted = onValueCommit,
  value,
  ...props
}: SliderProps<Value>) {
  const currentValue = value ?? defaultValue
  const thumbCount = Array.isArray(currentValue) ? currentValue.length : 1

  return (
    <SliderPrimitive.Root<Value>
      {...props}
      className={cn(
        "data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full",
        className,
      )}
      defaultValue={defaultValue}
      minStepsBetweenValues={minStepsBetweenValues}
      onValueCommitted={onValueCommitted}
      value={value}
    >
      <SliderPrimitive.Control className="relative flex cursor-pointer touch-none select-none data-[orientation=horizontal]:h-5 data-[orientation=horizontal]:w-full data-[orientation=horizontal]:items-center data-[orientation=vertical]:h-full data-[orientation=vertical]:w-5 data-[orientation=vertical]:justify-center data-disabled:cursor-not-allowed">
        <SliderPrimitive.Track className="relative grow rounded-full bg-surface-sunken data-[orientation=horizontal]:h-1.5 data-[orientation=vertical]:w-1.5 data-[orientation=vertical]:grow-0 data-[orientation=vertical]:self-stretch">
          <SliderPrimitive.Indicator className="rounded-full bg-primary data-disabled:opacity-50" />
        </SliderPrimitive.Track>
        {Array.from({ length: thumbCount }, (_, index) => (
          <SliderPrimitive.Thumb
            key={index}
            className={cn(
              "size-[17px] rounded-full border border-line-strong bg-surface-raised shadow-sm has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring data-disabled:opacity-50",
              focusRing,
            )}
            getAriaLabel={
              getAriaLabel ??
              (() =>
                ariaLabelThumb ??
                (thumbCount === 1
                  ? "Value"
                  : index === 0
                    ? "Minimum"
                    : index === thumbCount - 1
                      ? "Maximum"
                      : `Value ${index + 1}`))
            }
            index={index}
          />
        ))}
      </SliderPrimitive.Control>
    </SliderPrimitive.Root>
  )
}

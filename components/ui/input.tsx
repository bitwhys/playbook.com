"use client"

import { Input as InputPrimitive } from "@base-ui/react"
import {
  EyeIcon,
  EyeSlashIcon,
  MagnifyingGlassIcon,
} from "@phosphor-icons/react"
import type * as React from "react"
import { type ReactElement, useState } from "react"
import { cn } from "tailwind-variants"

export type InputProps = Omit<
  InputPrimitive.Props & React.RefAttributes<HTMLInputElement>,
  "size"
> & {
  size?: "sm" | "default" | "lg" | number
  unstyled?: boolean
  nativeInput?: boolean
  hasError?: boolean
  enableStepper?: boolean
  inputClassName?: string
}

export function Input({
  className,
  size = "default",
  unstyled = false,
  nativeInput = false,
  hasError = false,
  enableStepper = true,
  inputClassName,
  style,
  type,
  ...props
}: InputProps): ReactElement {
  const [passwordVisible, setPasswordVisible] = useState(false)
  const isPassword = type === "password"
  const isSearch = type === "search" && !unstyled
  const fieldType = isPassword && passwordVisible ? "text" : type
  const fieldClassName = cn(
    "h-8.5 w-full min-w-0 rounded-[inherit] px-[calc(--spacing(3)-1px)] text-ink leading-8.5 outline-none [transition:background-color_5000000s_ease-in-out_0s] placeholder:text-ink-muted sm:h-7.5 sm:leading-7.5 autofill:[-webkit-text-fill-color:var(--color-ink)]",
    size === "sm" &&
      "h-7.5 px-[calc(--spacing(2.5)-1px)] leading-7.5 sm:h-6.5 sm:leading-6.5",
    size === "lg" && "h-9.5 leading-9.5 sm:h-8.5 sm:leading-8.5",
    isSearch && "ps-8",
    isPassword && "pe-10",
    !enableStepper &&
      type === "number" &&
      "[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none",
    type === "search" &&
      "[&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none [&::-webkit-search-results-button]:appearance-none [&::-webkit-search-results-decoration]:appearance-none",
    type === "file" &&
      "text-ink-muted file:me-3 file:bg-transparent file:font-medium file:text-ink file:text-sm",
    inputClassName,
  )

  return (
    <span
      className={
        cn(
          !unstyled &&
            "relative inline-flex w-full rounded-md border border-line-strong bg-background not-dark:bg-clip-padding text-base shadow-xs/5 ring-ring/24 transition-shadow before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-lg)-1px)] not-has-disabled:not-has-focus-visible:not-has-aria-invalid:before:shadow-[0_1px_--theme(--color-black/4%)] has-focus-visible:has-aria-invalid:border-destructive/64 has-focus-visible:has-aria-invalid:ring-destructive/16 has-aria-invalid:border-destructive/36 has-focus-visible:border-ring has-autofill:bg-foreground/4 has-disabled:opacity-64 has-[:disabled,:focus-visible,[aria-invalid]]:shadow-none has-focus-visible:ring-[3px] sm:text-sm dark:bg-input/32 dark:has-autofill:bg-foreground/8 dark:has-aria-invalid:ring-destructive/24 dark:not-has-disabled:not-has-focus-visible:not-has-aria-invalid:before:shadow-[0_-1px_--theme(--color-white/6%)]",
          (isSearch || isPassword) && "relative",
          className,
        ) || undefined
      }
      data-size={size}
      data-slot="input-control"
    >
      {isSearch && (
        <MagnifyingGlassIcon
          aria-hidden
          className="pointer-events-none absolute start-2.5 top-1/2 size-4 -translate-y-1/2 text-ink-placeholder"
        />
      )}
      {nativeInput ? (
        <input
          aria-invalid={hasError || undefined}
          className={fieldClassName}
          type={fieldType}
          data-slot="input"
          size={typeof size === "number" ? size : undefined}
          style={typeof style === "function" ? undefined : style}
          {...props}
        />
      ) : (
        <InputPrimitive
          aria-invalid={hasError || undefined}
          className={fieldClassName}
          type={fieldType}
          data-slot="input"
          size={typeof size === "number" ? size : undefined}
          style={style}
          {...props}
        />
      )}
      {isPassword && (
        <button
          aria-label={passwordVisible ? "Hide password" : "Show password"}
          className="absolute end-2 top-1/2 -translate-y-1/2 rounded-sm p-1 text-ink-muted focus-visible:outline-2 focus-visible:outline-ring"
          disabled={props.disabled}
          onClick={() => setPasswordVisible(visible => !visible)}
          type="button"
        >
          {passwordVisible ? (
            <EyeSlashIcon aria-hidden />
          ) : (
            <EyeIcon aria-hidden />
          )}
        </button>
      )}
    </span>
  )
}

export { InputPrimitive }

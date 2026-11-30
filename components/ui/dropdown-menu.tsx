"use client"

// Adapted from Tremor Raw Dropdown Menu [v0.0.0].
import { Menu } from "@base-ui/react/menu"
import {
  CaretRightIcon,
  CheckIcon,
  CircleIcon,
  MinusIcon,
  RadioButtonIcon,
} from "@phosphor-icons/react"
import { cn } from "tailwind-variants"
import type { StyledProps } from "./control-styles"

export const DropdownMenu = Menu.Root
export const DropdownMenuTrigger = Menu.Trigger
export const DropdownMenuGroup = Menu.Group
export const DropdownMenuSubMenu = Menu.SubmenuRoot
export const DropdownMenuRadioGroup = Menu.RadioGroup

type MenuPositioning = Pick<
  Menu.Positioner.Props,
  "side" | "sideOffset" | "align" | "alignOffset" | "collisionPadding"
>

type DropdownMenuContentProps = StyledProps<Menu.Popup.Props> & MenuPositioning

export function DropdownMenuContent({
  align,
  alignOffset,
  className,
  collisionPadding = 8,
  side,
  sideOffset = 8,
  ...props
}: DropdownMenuContentProps) {
  return (
    <Menu.Portal>
      <Menu.Positioner
        align={align}
        alignOffset={alignOffset}
        className="z-50"
        collisionPadding={collisionPadding}
        side={side}
        sideOffset={sideOffset}
      >
        <Menu.Popup
          {...props}
          className={cn(
            "max-h-(--available-height) min-w-40 origin-(--transform-origin) overflow-y-auto rounded-md border border-line bg-surface-raised p-1 text-ink shadow-lg outline-none transition-[opacity,scale] data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 motion-reduce:transition-none",
            className,
          )}
        />
      </Menu.Positioner>
    </Menu.Portal>
  )
}

export function DropdownMenuSubMenuContent({
  align = "start",
  sideOffset = 4,
  ...props
}: DropdownMenuContentProps) {
  return (
    <DropdownMenuContent align={align} sideOffset={sideOffset} {...props} />
  )
}

const itemStyles =
  "relative flex cursor-pointer select-none items-center gap-2 rounded-sm px-2 py-1.5 text-sm text-ink outline-none transition-colors data-checked:font-semibold data-disabled:cursor-not-allowed data-disabled:text-ink-disabled data-highlighted:bg-surface-hover"

export function DropdownMenuSubMenuTrigger({
  children,
  className,
  ...props
}: StyledProps<Menu.SubmenuTrigger.Props>) {
  return (
    <Menu.SubmenuTrigger
      {...props}
      className={cn(itemStyles, "data-popup-open:bg-surface-hover", className)}
    >
      {children}
      <CaretRightIcon
        aria-hidden
        className="ms-auto size-4 shrink-0 rtl:rotate-180"
      />
    </Menu.SubmenuTrigger>
  )
}

type ItemDetails = {
  hint?: string
  shortcut?: string
}

function MenuItemDetails({ hint, shortcut }: ItemDetails) {
  return (
    <>
      {hint && (
        <span className="ms-auto text-xs font-normal text-ink-muted">
          {hint}
        </span>
      )}
      {shortcut && (
        <kbd className="ms-auto text-xs font-normal text-ink-muted">
          {shortcut}
        </kbd>
      )}
    </>
  )
}

export function DropdownMenuItem({
  children,
  className,
  hint,
  shortcut,
  ...props
}: StyledProps<Menu.Item.Props> & ItemDetails) {
  return (
    <Menu.Item {...props} className={cn(itemStyles, className)}>
      {children}
      <MenuItemDetails hint={hint} shortcut={shortcut} />
    </Menu.Item>
  )
}

type DropdownMenuCheckboxItemProps = Omit<
  StyledProps<Menu.CheckboxItem.Props>,
  "checked"
> &
  ItemDetails & { checked?: boolean | "indeterminate" }

export function DropdownMenuCheckboxItem({
  checked,
  children,
  className,
  closeOnClick = true,
  hint,
  shortcut,
  ...props
}: DropdownMenuCheckboxItemProps) {
  const mixed = checked === "indeterminate"

  return (
    <Menu.CheckboxItem
      {...props}
      {...(mixed
        ? { "aria-checked": "mixed" as const, "data-indeterminate": "" }
        : {})}
      checked={mixed ? false : checked}
      className={cn(
        itemStyles,
        "ps-8 data-indeterminate:font-semibold",
        className,
      )}
      closeOnClick={closeOnClick}
    >
      <span className="absolute start-2 flex size-4 items-center justify-center">
        {mixed ? (
          <MinusIcon aria-hidden className="size-4" />
        ) : (
          <Menu.CheckboxItemIndicator>
            <CheckIcon aria-hidden className="size-4" />
          </Menu.CheckboxItemIndicator>
        )}
      </span>
      {children}
      <MenuItemDetails hint={hint} shortcut={shortcut} />
    </Menu.CheckboxItem>
  )
}

export function DropdownMenuRadioItem({
  children,
  className,
  closeOnClick = true,
  hint,
  iconType = "radio",
  shortcut,
  ...props
}: StyledProps<Menu.RadioItem.Props> &
  ItemDetails & { iconType?: "check" | "radio" }) {
  return (
    <Menu.RadioItem
      {...props}
      className={cn(itemStyles, "group/radio ps-8", className)}
      closeOnClick={closeOnClick}
    >
      <span className="absolute start-2 flex size-4 items-center justify-center">
        {iconType === "radio" && (
          <CircleIcon
            aria-hidden
            className="size-4 text-ink-muted group-data-checked/radio:hidden"
          />
        )}
        <Menu.RadioItemIndicator>
          {iconType === "radio" ? (
            <RadioButtonIcon aria-hidden className="size-4 text-ink" />
          ) : (
            <CheckIcon aria-hidden className="size-4" />
          )}
        </Menu.RadioItemIndicator>
      </span>
      {children}
      <MenuItemDetails hint={hint} shortcut={shortcut} />
    </Menu.RadioItem>
  )
}

export function DropdownMenuLabel({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      {...props}
      className={cn(
        "px-2 py-1.5 text-xs font-medium text-ink-muted",
        className,
      )}
    />
  )
}

export function DropdownMenuSeparator({
  className,
  ...props
}: StyledProps<Menu.Separator.Props>) {
  return (
    <Menu.Separator
      {...props}
      className={cn("-mx-1 my-1 border-t border-line", className)}
    />
  )
}

export function DropdownMenuIconWrapper({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      {...props}
      className={cn(
        "flex size-4 shrink-0 items-center justify-center text-ink-muted [&>svg]:size-full",
        className,
      )}
    />
  )
}

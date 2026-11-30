"use client"

import { Tabs as TabsPrimitives } from "@base-ui/react/tabs"
import React from "react"

import { cn } from "tailwind-variants"
import type { StyledProps } from "./control-styles"
import { focusRing } from "./control-styles"

const Tabs = (
  props: Omit<
    StyledProps<React.ComponentPropsWithoutRef<typeof TabsPrimitives.Root>>,
    "orientation"
  >,
) => {
  return <TabsPrimitives.Root {...props} />
}

Tabs.displayName = "Tabs"

type TabsListVariant = "line" | "solid"

const TabsListVariantContext = React.createContext<TabsListVariant>("line")

interface TabsListProps
  extends StyledProps<
    React.ComponentPropsWithoutRef<typeof TabsPrimitives.List>
  > {
  variant?: TabsListVariant
}

const variantStyles: Record<TabsListVariant, string> = {
  line: cn(
    // base
    "flex items-center justify-start border-b",
    // border color
    "border-line",
  ),
  solid: cn(
    // base
    "inline-flex items-center justify-center rounded-md p-1",
    // border color
    // "border-line",
    // background color
    "bg-surface-sunken",
  ),
}

const TabsList = React.forwardRef<
  React.ElementRef<typeof TabsPrimitives.List>,
  TabsListProps
>(({ className, variant = "line", children, ...props }, forwardedRef) => (
  <TabsPrimitives.List
    activateOnFocus
    loopFocus
    ref={forwardedRef}
    className={cn(variantStyles[variant], className)}
    {...props}
  >
    <TabsListVariantContext.Provider value={variant}>
      {children}
    </TabsListVariantContext.Provider>
  </TabsPrimitives.List>
))

TabsList.displayName = "TabsList"

function getVariantStyles(tabVariant: TabsListVariant) {
  switch (tabVariant) {
    case "line":
      return cn(
        // base
        "-mb-px items-center justify-center whitespace-nowrap border-b-2 border-transparent px-3 pb-3 text-sm font-medium transition-all",
        // text color
        "text-ink-muted",
        // hover
        "hover:text-gray-700 dark:hover:text-gray-400",
        // border hover
        "hover:border-gray-300 dark:hover:border-gray-400",
        // selected
        "data-active:border-ink data-active:text-ink",
        // disabled
        "data-disabled:pointer-events-none",
        "disabled:text-gray-300 dark:disabled:text-gray-700",
      )
    case "solid":
      return cn(
        // base
        "inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1 text-sm font-medium transition-all",
        // text color
        "text-ink-muted",
        // hover
        "hover:text-gray-700 dark:hover:text-gray-200",
        // selected
        "data-active:bg-surface-raised data-active:text-ink data-active:shadow-sm",
        // disabled
        "data-disabled:pointer-events-none disabled:text-gray-400 disabled:opacity-50 dark:disabled:text-gray-600",
      )
  }
}

const TabsTrigger = React.forwardRef<
  React.ElementRef<typeof TabsPrimitives.Tab>,
  StyledProps<React.ComponentPropsWithoutRef<typeof TabsPrimitives.Tab>>
>(({ className, children, ...props }, forwardedRef) => {
  const variant = React.useContext(TabsListVariantContext)
  return (
    <TabsPrimitives.Tab
      ref={forwardedRef}
      className={cn(getVariantStyles(variant), focusRing, className)}
      {...props}
    >
      {children}
    </TabsPrimitives.Tab>
  )
})

TabsTrigger.displayName = "TabsTrigger"

const TabsContent = React.forwardRef<
  React.ElementRef<typeof TabsPrimitives.Panel>,
  StyledProps<React.ComponentPropsWithoutRef<typeof TabsPrimitives.Panel>>
>(({ className, ...props }, forwardedRef) => (
  <TabsPrimitives.Panel
    ref={forwardedRef}
    className={cn("outline-hidden", focusRing, className)}
    {...props}
  />
))

TabsContent.displayName = "TabsContent"

export { Tabs, TabsContent, TabsList, TabsTrigger }

'use client'

// Tremor Raw Drawer [v0.0.0]

import { Drawer as DrawerPrimitives } from '@base-ui/react/drawer'
import { XIcon } from '@phosphor-icons/react'
import * as React from 'react'

import { cn as cx } from 'tailwind-variants'
import { type StyledProps } from './control-styles'

import { Button } from './button'

const Drawer = (props: DrawerPrimitives.Root.Props) => {
  return <DrawerPrimitives.Root swipeDirection="right" {...props} />
}
Drawer.displayName = 'Drawer'

const DrawerTrigger = DrawerPrimitives.Trigger
const DrawerClose = DrawerPrimitives.Close
const DrawerPortal = DrawerPrimitives.Portal

const DrawerOverlay = React.forwardRef<
  React.ElementRef<typeof DrawerPrimitives.Backdrop>,
  StyledProps<React.ComponentPropsWithoutRef<typeof DrawerPrimitives.Backdrop>>
>(({ className, ...props }, forwardedRef) => {
  return (
    <DrawerPrimitives.Backdrop
      {...props}
      ref={forwardedRef}
      className={cx(
        'fixed inset-0 z-50 bg-black/50 transition-opacity data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none',
        className
      )}
    />
  )
})

DrawerOverlay.displayName = 'DrawerOverlay'

const DrawerContent = React.forwardRef<
  React.ElementRef<typeof DrawerPrimitives.Popup>,
  StyledProps<React.ComponentPropsWithoutRef<typeof DrawerPrimitives.Popup>>
>(({ className, ...props }, forwardedRef) => {
  return (
    <DrawerPortal>
      <DrawerOverlay />
      <DrawerPrimitives.Viewport className="pointer-events-none fixed inset-0 z-50 flex justify-end p-2">
        <DrawerPrimitives.Popup
          {...props}
          ref={forwardedRef}
          className={cx(
            'pointer-events-auto flex h-full w-full flex-col overflow-y-auto rounded-md border border-line bg-surface-raised p-4 text-ink shadow-lg outline-none transition-[opacity,translate] data-ending-style:translate-x-full data-ending-style:opacity-0 data-starting-style:translate-x-full data-starting-style:opacity-0 data-swiping:transition-none motion-reduce:transition-none sm:max-w-lg sm:p-6',
            'translate-x-(--drawer-swipe-movement-x)',
            className
          )}
        />
      </DrawerPrimitives.Viewport>
    </DrawerPortal>
  )
})

DrawerContent.displayName = 'DrawerContent'

const DrawerHeader = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<'div'>
>(({ children, className, ...props }, ref) => {
  return (
    <div
      ref={ref}
      className="-mx-6 flex items-start justify-between gap-x-4 border-b border-gray-200 px-6 pb-4 dark:border-gray-900"
      {...props}
    >
      <div className={cx('mt-1 flex flex-col gap-y-1', className)}>
        {children}
      </div>
      <DrawerPrimitives.Close
        aria-label="Close"
        render={<Button size="icon" variant="ghost" />}
      >
        <XIcon aria-hidden />
      </DrawerPrimitives.Close>
    </div>
  )
})

DrawerHeader.displayName = 'Drawer.Header'

const DrawerTitle = React.forwardRef<
  React.ElementRef<typeof DrawerPrimitives.Title>,
  StyledProps<React.ComponentPropsWithoutRef<typeof DrawerPrimitives.Title>>
>(({ className, ...props }, forwardedRef) => (
  <DrawerPrimitives.Title
    ref={forwardedRef}
    className={cx(
      // base
      'text-base font-semibold',
      // text color
      'text-ink',
      className
    )}
    {...props}
  />
))

DrawerTitle.displayName = 'DrawerTitle'

const DrawerBody = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<'div'>
>(({ className, ...props }, ref) => {
  return <div ref={ref} className={cx('flex-1 py-4', className)} {...props} />
})

DrawerBody.displayName = 'Drawer.Body'

const DrawerDescription = React.forwardRef<
  React.ElementRef<typeof DrawerPrimitives.Description>,
  StyledProps<
    React.ComponentPropsWithoutRef<typeof DrawerPrimitives.Description>
  >
>(({ className, ...props }, forwardedRef) => {
  return (
    <DrawerPrimitives.Description
      ref={forwardedRef}
      className={cx('text-ink-muted', className)}
      {...props}
    />
  )
})

DrawerDescription.displayName = 'DrawerDescription'

const DrawerFooter = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => {
  return (
    <div
      className={cx(
        'flex flex-col-reverse border-t border-gray-200 pt-4 sm:flex-row sm:justify-end sm:space-x-2 dark:border-gray-900',
        className
      )}
      {...props}
    />
  )
}

DrawerFooter.displayName = 'DrawerFooter'

export {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
}

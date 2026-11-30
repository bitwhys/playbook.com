'use client'

// Tremor Raw Accordion [v0.0.0]

import { Accordion as AccordionPrimitives } from '@base-ui/react/accordion'
import { CaretDownIcon } from '@phosphor-icons/react'
import React from 'react'

import { cn as cx } from 'tailwind-variants'
import type { StyledProps } from './control-styles'

const Accordion = AccordionPrimitives.Root

const AccordionTrigger = React.forwardRef<
  React.ElementRef<typeof AccordionPrimitives.Trigger>,
  StyledProps<
    React.ComponentPropsWithoutRef<typeof AccordionPrimitives.Trigger>
  >
>(({ className, children, ...props }, forwardedRef) => (
  <AccordionPrimitives.Header className="flex">
    <AccordionPrimitives.Trigger
      className={cx(
        // base
        'group flex flex-1 cursor-pointer items-center justify-between py-3 text-left text-sm font-medium leading-none',
        // text color
        'text-ink',
        // disabled
        'data-disabled:cursor-default data-disabled:text-gray-400 dark:data-disabled:text-gray-600',
        //focus
        'focus-visible:z-10 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring',
        className
      )}
      {...props}
      ref={forwardedRef}
    >
      {children}
      <CaretDownIcon
        className={cx(
          // base
          'size-5 shrink-0 transition-transform duration-150 group-data-panel-open:rotate-180',
          // text color
          'text-ink-placeholder',
          // disabled
          'group-data-disabled:text-ink-disabled'
        )}
        aria-hidden="true"
        focusable="false"
      />
    </AccordionPrimitives.Trigger>
  </AccordionPrimitives.Header>
))

AccordionTrigger.displayName = 'AccordionTrigger'

const AccordionContent = React.forwardRef<
  React.ElementRef<typeof AccordionPrimitives.Panel>,
  StyledProps<React.ComponentPropsWithoutRef<typeof AccordionPrimitives.Panel>>
>(({ className, children, ...props }, forwardedRef) => (
  <AccordionPrimitives.Panel
    ref={forwardedRef}
    className={cx(
      'h-(--accordion-panel-height) overflow-hidden transition-[height] duration-150 data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none'
    )}
    {...props}
  >
    <div
      className={cx(
        // base
        'overflow-hidden pb-4 text-sm',
        // text color
        'text-ink-muted',
        className
      )}
    >
      {children}
    </div>
  </AccordionPrimitives.Panel>
))

AccordionContent.displayName = 'AccordionContent'

const AccordionItem = React.forwardRef<
  React.ElementRef<typeof AccordionPrimitives.Item>,
  StyledProps<React.ComponentPropsWithoutRef<typeof AccordionPrimitives.Item>>
>(({ className, ...props }, forwardedRef) => (
  <AccordionPrimitives.Item
    ref={forwardedRef}
    className={cx(
      // base
      'overflow-hidden border-b first:mt-0',
      // border color
      'border-line',
      className
    )}

    {...props}
  />
))

AccordionItem.displayName = 'AccordionItem'

export { Accordion, AccordionContent, AccordionItem, AccordionTrigger }

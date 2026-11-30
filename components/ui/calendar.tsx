'use client'

import dynamic from 'next/dynamic'

// DayPicker v8 reads the current date on every render, including when a
// caller supplies today. Resolve that date in the browser on static routes.
export const Calendar = dynamic(
  () => import('./calendar-grid').then((module) => module.CalendarGrid),
  { ssr: false }
)

export type { Matcher } from 'react-day-picker'

import type { Metadata } from 'next'
import { TableIcon } from '@phosphor-icons/react/ssr'
import { ExplorationGrid } from '@/components/exploration-grid'
import PageTemplate from '@/components/page-template'
import { dataCatalog } from './catalog'

export const metadata: Metadata = { title: 'Data' }

export default function Page() {
  const items = Object.values(dataCatalog).map((entry) => ({
    ...entry,
    linkLabel: 'View sample table',
    preview: (
      <div
        aria-hidden="true"
        className="flex size-24 items-center justify-center rounded-2xl border border-line bg-surface-raised shadow-xs sm:size-32"
      >
        <TableIcon weight="thin" className="size-14 text-gray-11 sm:size-20" />
      </div>
    ),
  }))

  return (
    <PageTemplate
      title="Data"
      description="Browse standalone charts and data tables."
      contentLayout="full-width"
    >
      <ExplorationGrid items={items} />
    </PageTemplate>
  )
}

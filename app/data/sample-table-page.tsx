import Link from 'next/link'
import PageTemplate from '@/components/page-template'

type SampleTablePageProps = {
  title: string
  description: string
  columns: readonly string[]
  rows: readonly { id: string; cells: readonly (string | number)[] }[]
}

export function SampleTablePage({
  title,
  description,
  columns,
  rows,
}: SampleTablePageProps) {
  return (
    <PageTemplate
      title={title}
      description={description}
      contentLayout="full-width"
    >
      <div className="space-y-6 px-5 py-8 sm:px-8">
        <div
          role="region"
          aria-label={`${title} table`}
          tabIndex={0}
          className="overflow-x-auto rounded-lg border border-line bg-surface focus-visible:outline-2 focus-visible:-outline-offset-2"
        >
          <table className="w-full text-left text-sm whitespace-nowrap tabular-nums">
            <caption className="border-b border-line px-4 py-3 text-left text-muted">
              Fictional sample data
            </caption>
            <thead className="border-b border-line bg-surface-raised">
              <tr>
                {columns.map((column) => (
                  <th
                    key={column}
                    scope="col"
                    className="px-4 py-3 font-medium"
                  >
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((row) => (
                <tr key={row.id}>
                  {columns.map((column, index) => (
                    <td key={column} className="px-4 py-3">
                      {row.cells[index]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Link
          href="/data"
          className="inline-block text-sm underline decoration-line underline-offset-4 hover:decoration-ink"
        >
          Back to Data
        </Link>
      </div>
    </PageTemplate>
  )
}

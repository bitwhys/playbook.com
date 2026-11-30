import Link from 'next/link'
import PageTemplate from '@/components/page-template'
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRoot,
  TableRow,
} from '@/components/ui/table'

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
        <TableRoot
          role="region"
          aria-label={`${title} table`}
          tabIndex={0}
          className="overflow-x-auto rounded-lg border border-line bg-surface focus-visible:outline-2 focus-visible:-outline-offset-2"
        >
          <Table className="caption-top border-b-0 text-left text-sm tabular-nums">
            <TableCaption className="mt-0 border-b border-line px-4 py-3 text-left">
              Fictional sample data
            </TableCaption>
            <TableHead className="border-b border-line bg-surface-raised">
              <TableRow>
                {columns.map((column) => (
                  <TableHeaderCell
                    key={column}
                    scope="col"
                    className="border-b-0 py-3 font-medium"
                  >
                    {column}
                  </TableHeaderCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody className="divide-line dark:divide-line">
              {rows.map((row) => (
                <TableRow key={row.id}>
                  {columns.map((column, index) => (
                    <TableCell
                      key={column}
                      className="px-4 py-3 text-ink dark:text-ink"
                    >
                      {row.cells[index]}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableRoot>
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

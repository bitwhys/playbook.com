import type { Metadata } from "next"
import { dataCatalog } from "../catalog"
import { SampleTablePage } from "../sample-table-page"

const { title, description } = dataCatalog.rasDraftPicks

export const metadata: Metadata = { title, description }

const columns = [
  "Draft year",
  "Overall pick",
  "Player",
  "Position",
  "Relative Athletic Score",
]

const rows = [
  { id: "2024-12", cells: [2024, 12, "Jordan Vale", "WR", "9.42"] },
  { id: "2024-36", cells: [2024, 36, "Cameron Reed", "CB", "8.76"] },
  { id: "2025-18", cells: [2025, 18, "Micah Ellis", "OT", "9.15"] },
]

export default function Page() {
  return (
    <SampleTablePage
      title={title}
      description={description}
      columns={columns}
      rows={rows}
    />
  )
}

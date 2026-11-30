import type { Metadata } from "next"
import { dataCatalog } from "../catalog"
import { SampleTablePage } from "../sample-table-page"

const { title, description } = dataCatalog.nbaTeamRecords

export const metadata: Metadata = { title, description }

const columns = ["Season", "Team", "Wins", "Losses"]

const rows = [
  { id: "harbor", cells: ["2024–25", "Harbor", 52, 30] },
  { id: "summit", cells: ["2024–25", "Summit", 45, 37] },
  { id: "grove", cells: ["2024–25", "Grove", 33, 49] },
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

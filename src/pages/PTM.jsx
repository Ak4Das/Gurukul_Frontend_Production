import { UsersRound } from "lucide-react"
import CrudPage from "../components/CrudPage"
import { Badge } from "../components/ui"
import { useLookups } from "../hooks/useLookups"
import { ptmValidationSchema } from "../schema/PTM.schema"

const STAFF_TEACHER = ["admin", "clerk", "supervisor", "teacher"]

const classOptions = (lk) =>
  (lk.classes || []).map((c) => ({
    value: c._id,
    label: `${c.name} ${c.section} (${c.academicYear})`,
  }))

export function PTM() {
  const lookups = useLookups(["classes"])
  return (
    <CrudPage
      lookups={lookups}
      cfg={{
        endpoint: "/ptm",
        title: "Parent-Teacher Meetings",
        icon: UsersRound,
        addLabel: "Schedule PTM",
        writeRoles: STAFF_TEACHER,
        tabs: [
          {
            key: "scheduled",
            label: "Scheduled",
            color: "teal",
            match: (r) => r.status === "scheduled",
          },
          {
            key: "completed",
            label: "Completed",
            color: "green",
            match: (r) => r.status === "completed",
          },
          {
            key: "cancelled",
            label: "Cancelled",
            color: "red",
            match: (r) => r.status === "cancelled",
          },
        ],
        columns: [
          { key: "date", label: "Date" },
          { key: "title", label: "Meeting", render: (r) => <b>{r.title}</b> },
          { key: "slots", label: "Slots" },
          {
            key: "status",
            label: "Status",
            render: (r) => <Badge value={r.status} />,
          },
          { key: "notes", label: "Notes" },
        ],
        fields: [
          { name: "title", label: "Title", required: true, full: true },
          {
            name: "date",
            label: "Date",
            type: "date",
            default: new Date().toISOString().slice(0, 10),
          },
          {
            name: "status",
            label: "Status",
            type: "select",
            options: ["scheduled", "completed", "cancelled"],
            default: "",
            required:true
          },
          {
            name: "slots",
            label: "Slot Details",
            placeholder: "e.g. 09:00-12:00 (15 min per parent)",
            required: true,
            full: true,
          },
          {
            name: "classIds",
            label: "Classes",
            type: "multiSelect",
            options: classOptions,
            required: true,
            default: [],
            full: true,
          },
          {
            name: "notes",
            label: "Notes",
            type: "textarea",
            required: true,
            full: true,
          },
        ],
        validationSchema: ptmValidationSchema,
      }}
    />
  )
}

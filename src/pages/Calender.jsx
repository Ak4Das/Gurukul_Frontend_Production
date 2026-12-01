import {
  CalendarDays,
} from "lucide-react"
import CrudPage from "../components/CrudPage"
import { Badge } from "../components/ui"
import { calendarEventValidationSchema } from "../schema/Calender.schema"

const STAFF = ["admin", "clerk", "supervisor"]

export function CalendarPage() {
  return (
    <CrudPage
      cfg={{
        endpoint: "/calendar",
        title: "School Calendar",
        icon: CalendarDays,
        addLabel: "Add Event",
        writeRoles: STAFF,
        tabs: [
          {
            key: "holiday",
            label: "Holidays",
            color: "red",
            match: (r) => r.type === "holiday",
          },
          {
            key: "event",
            label: "Events",
            color: "teal",
            match: (r) => r.type === "event",
          },
          {
            key: "exam",
            label: "Exams",
            color: "purple",
            match: (r) => r.type === "exam",
          },
          {
            key: "other",
            label: "Other",
            color: "gray",
            match: (r) => r.type === "other",
          },
        ],
        columns: [
          { key: "date", label: "Date" },
          { key: "title", label: "Event", render: (r) => <b>{r.title}</b> },
          {
            key: "type",
            label: "Type",
            render: (r) => <Badge value={r.type} />,
          },
          { key: "description", label: "Description" },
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
            name: "type",
            label: "Type",
            type: "select",
            options: ["event", "holiday", "exam", "meeting", "other"],
            default: "event",
          },
          {
            name: "description",
            label: "Description",
            type: "textarea",
            full: true,
          },
        ],
        validationSchema: calendarEventValidationSchema,
      }}
    />
  )
}
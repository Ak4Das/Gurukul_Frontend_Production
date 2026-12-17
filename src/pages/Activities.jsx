import { Trophy } from "lucide-react"
import CrudPage from "../components/CrudPage"
import { Badge } from "../components/ui"
import { useLookups } from "../hooks/useLookups"
import { activityValidationSchema } from "../schema/Activity.schema"
import { useEffect, useMemo, useState } from "react"
import { api } from "../api"

const STAFF_TEACHER = ["admin", "clerk", "supervisor", "teacher"]

const classOptions = (lk) =>
  (lk.classes || []).map((c) => ({
    value: c._id,
    label: `${c.name} ${c.section} (${c.academicYear})`,
  }))

export function Activities() {
  const lookups = useLookups(["classes"])
  const [users, setUsers] = useState([])

  const load = () =>
    api
      .get("/users", {
        params: { role: ["admin", "clerk", "supervisor", "teacher"] },
      })
      .then(({ data }) => setUsers(data))

  useEffect(() => {
    load()
  }, [])

  const userOptions = useMemo(
    () =>
      users.map((u) => ({
        value: u.username,
        label: `${u.fullName} (${u.role})`,
      })),
    [users],
  )

  return (
    <CrudPage
      lookups={lookups}
      cfg={{
        endpoint: "/activities",
        title: "Activities",
        icon: Trophy,
        addLabel: "Add Activity",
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
            color: "gray",
            match: (r) => r.status === "cancelled",
          },
        ],
        columns: [
          { key: "date", label: "Date" },
          { key: "title", label: "Activity", render: (r) => <b>{r.title}</b> },
          {
            key: "type",
            label: "Type",
            render: (r) => <Badge value={r.type} color="bg-purple" />,
          },
          { key: "inCharge", label: "In-charge" },
          {
            key: "status",
            label: "Status",
            render: (r) => <Badge value={r.status} />,
          },
        ],
        fields: [
          {
            name: "title",
            label: "Activity Title",
            required: true,
            full: true,
          },
          {
            name: "type",
            label: "Type",
            type: "select",
            options: ["Sports", "Cultural", "Academic", "Community", "Club"],
            default: "",
            required: true,
          },
          {
            name: "date",
            label: "Date",
            type: "date",
            default: new Date().toISOString().slice(0, 10),
          },
          {
            name: "inCharge",
            label: "In-charge",
            type: "select",
            options: userOptions,
            required: true,
          },
          {
            name: "status",
            label: "Status",
            type: "select",
            options: ["scheduled", "completed", "cancelled"],
            default: "",
            required: true,
          },
          {
            name: "classIds",
            label: "Class Ids",
            options: classOptions,
            type: "multiSelect",
            required: true,
            default: [],
            full: true,
          },
          {
            name: "description",
            label: "Description",
            type: "textarea",
            full: true,
          },
        ],
        validationSchema: activityValidationSchema,
      }}
    />
  )
}

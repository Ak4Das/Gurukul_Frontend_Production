import { BookMarked } from "lucide-react"
import CrudPage from "../components/CrudPage"
import { useLookups, className } from "../hooks/useLookups"
import { useApp } from "../context/AppContext"
import { logbookValidationSchema } from "../schema/Logbook.schema"

const STAFF_TEACHER = ["admin", "clerk", "supervisor", "teacher"]

const classOptions = (lk) =>
  (lk.classes || []).map((c) => ({
    value: c._id,
    label: `${c.name} ${c.section} (${c.academicYear})`,
  }))

const subjectOptions = (lk) =>
  (lk.subjects || []).map((s) => ({ value: s._id, label: s.name }))

export function Logbook() {
  const lookups = useLookups(["classes", "subjects"])
  const { user } = useApp()
  return (
    <CrudPage
      lookups={lookups}
      cfg={{
        endpoint: "/logbook",
        title: "Teaching Logbook",
        icon: BookMarked,
        addLabel: "Add Log Entry",
        writeRoles: STAFF_TEACHER,
        columns: [
          { key: "date", label: "Date" },
          { key: "teacherName", label: "Teacher" },
          {
            key: "classId",
            label: "Class",
            value: (r) => className(lookups.classes, r.classId),
          },
          {
            key: "subjectId",
            label: "Subject",
            value: (r) =>
              lookups.subjects.find((s) => s._id === r.subjectId)?.name || "—",
          },
          {
            key: "topicCovered",
            label: "Topic Covered",
            render: (r) => <b>{r.topicCovered}</b>,
          },
          { key: "homeworkGiven", label: "Homework Given" },
          { key: "remarks", label: "Remarks" },
        ],
        fields: [
          {
            name: "date",
            label: "Date",
            type: "date",
            default: new Date().toISOString().slice(0, 10),
          },
          { name: "teacherName", label: "Teacher", default: user?.fullName },
          {
            name: "classId",
            label: "Class",
            type: "select",
            options: classOptions,
            default: "",
            required: true,
          },
          {
            name: "subjectId",
            label: "Subject",
            type: "select",
            options: subjectOptions,
            default: "",
            required: true,
          },
          {
            name: "topicCovered",
            label: "Topic Covered",
            required: true,
            full: true,
          },
          { name: "homeworkGiven", label: "Homework Given", full: true },
          { name: "remarks", label: "Remarks", type: "textarea", full: true },
        ],
        validationSchema: logbookValidationSchema,
      }}
    />
  )
}

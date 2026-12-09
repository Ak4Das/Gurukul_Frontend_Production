import { Receipt } from "lucide-react"
import CrudPage from "../components/CrudPage"
import { Badge } from "../components/ui"
import { useApp } from "../context/AppContext"
import { useLookups } from "../hooks/useLookups"
import { feeStructureValidationSchema } from "../schema/FeeSturcture.schema"

const STAFF = ["admin", "clerk", "supervisor"]

const classOptions = (lk) =>
  (lk.classes || []).map((c) => ({
    value: c._id,
    label: `${c.name} ${c.section} (${c.academicYear})`,
  }))

export function FeeStructure() {
  const lookups = useLookups(["classes"])
  const { settings } = useApp()
  const cur = settings.currency || "₹"

  function getClasses(classes, classId) {
    const classObj = classes.find((cls) => cls._id === classId)
    return `${classObj.name}${classObj.section}`
  }

  return (
    <CrudPage
      lookups={lookups}
      cfg={{
        endpoint: "/fee-structures",
        title: "Fee Structure",
        icon: Receipt,
        addLabel: "Add Fee",
        writeRoles: STAFF,
        tabs: [
          {
            key: "active",
            label: "Active",
            color: "green",
            match: (r) => r.status === "active",
          },
          {
            key: "inactive",
            label: "Inactive",
            color: "gray",
            match: (r) => r.status === "inactive",
          },
        ],
        columns: [
          { key: "name", label: "Fee Name", render: (r) => <b>{r.name}</b> },
          {
            key: "category",
            label: "Category",
            render: (r) => <Badge value={r.category} color="bg-blue" />,
          },
          {
            key: "frequency",
            label: "Frequency",
            render: (r) => <Badge value={r.frequency} color="bg-purple" />,
          },
          {
            key: "status",
            label: "Status",
            render: (r) => <Badge value={r.status} />,
          },
        ],
        fields: [
          { name: "name", label: "Fee Name", required: true, full: true },
          {
            name: "category",
            label: "Category",
            type: "select",
            options: ["tuition", "transport", "exam", "admission", "other"],
            required: true,
          },
          {
            name: "frequency",
            label: "Frequency",
            type: "select",
            options: ["monthly", "annually"],
            default: "monthly",
          },
          { name: "amount", label: "Amount", type: "number", required: true },
          {
            name: "status",
            label: "Status",
            type: "select",
            options: ["active", "inactive"],
            default: "active",
          },
          {
            name: "classIds",
            label: "Class Ids",
            type: "multiSelect",
            options: classOptions,
            required: true,
            default: [],
            full: true,
          },
        ],
        validationSchema: feeStructureValidationSchema,
        viewFields: (r) =>
          r.classIds.map((obj) => [
            getClasses(lookups.classes, obj.classId),
            `${cur}${obj.amount}`,
          ]),
      }}
    />
  )
}

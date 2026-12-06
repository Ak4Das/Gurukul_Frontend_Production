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
            key: "amount",
            label: "Amount",
            value: (r) => r.amount,
            render: (r) => (
              <b>
                {cur}
                {(r.amount || 0).toLocaleString()}
              </b>
            ),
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
            options: [
              "tuition",
              "transport",
              "exam",
              "admission",
              "library",
              "other",
            ],
            required: true,
          },
          {
            name: "frequency",
            label: "Frequency",
            type: "select",
            options: ["one time", "monthly", "quarterly", "annually"],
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
      }}
    />
  )
}

import { Receipt, Landmark } from "lucide-react"
import CrudPage from "../components/CrudPage"
import { Badge } from "../components/ui"
import { useApp } from "../context/AppContext"

const STAFF = ["admin", "clerk", "supervisor"]

/* ---------------- Fee Structure ---------------- */
export function FeeStructure() {
  const { settings } = useApp()
  const cur = settings.currency || "₹"
  return (
    <CrudPage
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
            key: "archived",
            label: "Archived",
            color: "gray",
            match: (r) => r.status === "archived",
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
              "one-time",
              "activity",
              "lab",
              "other",
            ],
            default: "tuition",
          },
          {
            name: "frequency",
            label: "Frequency",
            type: "select",
            options: ["monthly", "annual", "one-time"],
            default: "monthly",
          },
          { name: "amount", label: "Amount", type: "number", required: true },
          {
            name: "status",
            label: "Status",
            type: "select",
            options: ["active", "archived"],
            default: "active",
          },
        ],
      }}
    />
  )
}

/* ---------------- Daily Accounts ---------------- */
export function DailyAccounts() {
  const { settings, user } = useApp()
  const cur = settings.currency || "₹"
  return (
    <CrudPage
      cfg={{
        endpoint: "/daily-accounts",
        title: "Daily Accounts",
        icon: Landmark,
        addLabel: "Add Entry",
        writeRoles: STAFF,
        tabs: [
          {
            key: "income",
            label: "Income",
            color: "green",
            match: (r) => r.type === "income",
          },
          {
            key: "expense",
            label: "Expense",
            color: "red",
            match: (r) => r.type === "expense",
          },
        ],
        columns: [
          { key: "date", label: "Date" },
          {
            key: "type",
            label: "Type",
            render: (r) => <Badge value={r.type} />,
          },
          {
            key: "category",
            label: "Category",
            render: (r) => <Badge value={r.category} color="bg-gray" />,
          },
          { key: "description", label: "Description" },
          {
            key: "amount",
            label: "Amount",
            value: (r) => r.amount,
            render: (r) => (
              <b className={r.type === "income" ? "txt-green" : "txt-red"}>
                {r.type === "income" ? "+" : "−"}
                {cur}
                {(r.amount || 0).toLocaleString()}
              </b>
            ),
          },
          {
            key: "mode",
            label: "Mode",
            render: (r) => <Badge value={r.mode} color="bg-gray" />,
          },
          { key: "recordedBy", label: "Recorded By" },
        ],
        fields: [
          {
            name: "date",
            label: "Date",
            type: "date",
            required: true,
            default: new Date().toISOString().slice(0, 10),
          },
          {
            name: "type",
            label: "Type",
            type: "select",
            options: ["income", "expense"],
            default: "expense",
          },
          {
            name: "category",
            label: "Category",
            type: "select",
            options: [
              "Fees",
              "Donation",
              "Utilities",
              "Supplies",
              "Maintenance",
              "Salary",
              "Transport",
              "Other",
            ],
            default: "Other",
          },
          { name: "amount", label: "Amount", type: "number", required: true },
          {
            name: "mode",
            label: "Mode",
            type: "select",
            options: ["cash", "online", "check", "upi", "card"],
            default: "cash",
          },
          { name: "recordedBy", label: "Recorded By", default: user?.fullName },
          { name: "description", label: "Description", full: true },
        ],
      }}
    />
  )
}

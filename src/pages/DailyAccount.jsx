import { Landmark } from "lucide-react"
import CrudPage from "../components/CrudPage"
import { Badge } from "../components/ui"
import { useApp } from "../context/AppContext"
import { dailyAccountValidationSchema } from "../schema/DailyAccount.schema"
import { useLookups } from "../hooks/useLookups"

const STAFF = ["admin", "clerk", "supervisor"]

export function DailyAccounts() {
  const lookups = useLookups(["inventory", "assets"])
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
          {
            key: "description",
            label: "Description",
            render: (r) => {
              if (r.category === "Fees") {
                return (
                  <p>
                    Receipt Number: <b>{r.receiptNumber}</b>, {r.description}
                  </p>
                )
              } else if (r.category === "Supplies") {
                return (
                  <p>
                    Item Name: <b>{r.itemName}</b>, {r.description}
                  </p>
                )
              } else if (r.category === "Salary") {
                return (
                  <p>
                    Slip Number: <b>{r.slipNumber}</b>, {r.description}
                  </p>
                )
              } else {
                return <p>{r.description}</p>
              }
            },
          },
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
          {
            name: "recordedBy",
            label: "Recorded By",
            default: user?.username,
            required: true,
          },
          { name: "receiptNumber", label: "Receipt Number (For fees only)" },
          {
            name: "itemName",
            label: "Item Name (For supplies only)",
            type: "select",
            options: lookups.inventory.map((i) => i.name),
            default: "A4 Paper",
          },
          {
            name: "assetName",
            label: "Asset Name (For maintenance only)",
            type: "select",
            options: lookups.assets.map((i) => i.name),
            default: "School Bus — KA01 AB 1234",
          },
          {
            name: "slipNumber",
            label: "Slip Number (For salary only)",
          },
          { name: "description", label: "Description", full: true },
        ],
        validationSchema: dailyAccountValidationSchema,
      }}
    />
  )
}

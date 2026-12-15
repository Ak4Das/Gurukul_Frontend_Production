import { LifeBuoy } from "lucide-react"
import CrudPage from "../components/CrudPage"
import { Badge } from "../components/ui"
import { useApp } from "../context/AppContext"
import { helpdeskTicketValidationSchema } from "../schema/Helpdesk.schema"

const ALL = ["admin", "clerk", "supervisor", "teacher", "student", "parent"]

export function Helpdesk() {
  const { user } = useApp()
  return (
    <CrudPage
      cfg={{
        endpoint: "/helpdesk",
        title: "Helpdesk",
        icon: LifeBuoy,
        addLabel: "Raise Ticket",
        writeRoles: ALL,
        tabs: [
          {
            key: "open",
            label: "Open",
            color: "red",
            match: (r) => r.status === "open",
          },
          {
            key: "in progress",
            label: "In Progress",
            color: "orange",
            match: (r) => r.status === "in progress",
          },
          {
            key: "resolved",
            label: "Resolved",
            color: "green",
            match: (r) => r.status === "resolved",
          },
        ],
        columns: [
          {
            key: "subject",
            label: "Subject",
            render: (r) => <b>{r.subject}</b>,
          },
          {
            key: "category",
            label: "Category",
            render: (r) => <Badge value={r.category} color="bg-gray" />,
          },
          {
            key: "raisedBy",
            label: "Raised By",
            render: (r) => (
              <div>
                {r.raisedBy}
                <div className="small muted">{r.role}</div>
              </div>
            ),
          },
          {
            key: "priority",
            label: "Priority",
            render: (r) => <Badge value={r.priority} />,
          },
          {
            key: "assignedTo",
            label: "Assigned To",
            render: (r) => r.assignedTo || <span className="muted">—</span>,
          },
          {
            key: "status",
            label: "Status",
            render: (r) => <Badge value={r.status} />,
          },
        ],
        fields: [
          { name: "subject", label: "Subject", required: true, full: true },
          {
            name: "description",
            label: "Description",
            type: "textarea",
            required: true,
            full: true,
          },
          {
            name: "category",
            label: "Category",
            type: "select",
            options: [
              "Academic",
              "Fees & Finance",
              "Transport",
              "IT & Portal",
              "Hostel",
              "General Query",
              "Other",
            ],
            default: "",
            required: true,
          },
          {
            name: "priority",
            label: "Priority",
            type: "select",
            options: ["low", "medium", "high", "urgent"],
            default: "",
            required: true,
          },
          {
            name: "raisedBy",
            label: "Raised By",
            default: user?.username,
            required: true,
          },
          {
            name: "role",
            label: "Role",
            type: "select",
            options: ["student", "parent", "teacher", "staff", "admin"],
            default: user?.role,
          },
          { name: "assignedTo", label: "Assigned To", required: true },
          {
            name: "status",
            label: "Status",
            type: "select",
            options: ["open", "in progress", "resolved", "closed"],
            default: "",
            required: true,
          },
        ],
        validationSchema: helpdeskTicketValidationSchema,
        viewFields: (r) => [
          ["Subject", r.subject],
          ["Category", r.category],
          ["Priority", r.priority],
          ["Raised By", `${r.raisedBy} (${r.role})`],
          ["Assigned To", r.assignedTo],
          ["Status", r.status],
          ["Description", r.description],
        ],
      }}
    />
  )
}

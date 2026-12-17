import { LifeBuoy } from "lucide-react"
import CrudPage from "../components/CrudPage"
import { Badge } from "../components/ui"
import { useApp } from "../context/AppContext"
import { helpdeskTicketValidationSchema } from "../schema/Helpdesk.schema"

const COMPLAINANT_ROLES = ["student", "parent", "teacher"]

const STAFF = ["admin", "clerk", "supervisor"]

export function Helpdesk() {
  const { user } = useApp()

  return (
    <CrudPage
      cfg={{
        endpoint: "/helpdesk",
        title: "Helpdesk",
        icon: LifeBuoy,
        addLabel: "Raise Ticket",

        // Only student, parent and teacher can create complaints.
        createRoles: COMPLAINANT_ROLES,

        // Only admin, clerk and supervisor can edit complaints.
        updateRoles: STAFF,

        // Only staff can delete complaints.
        deleteRoles: STAFF,

        // Delete is allowed only for closed complaints.
        canDeleteRow: (row) => row.status === "closed",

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
          {
            key: "closed",
            label: "Closed",
            color: "gray",
            match: (r) => r.status === "closed",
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
            label: "Last Updated By",
            render: (r) => r.assignedTo || <span className="muted">—</span>,
          },
          {
            key: "status",
            label: "Status",
            render: (r) => <Badge value={r.status} />,
          },
        ],

        fields: [
          {
            name: "subject",
            label: "Subject",
            required: !STAFF.includes(user.role),
            full: true,
            disabled: ({ modal }) => Boolean(modal?.data),
          },
          {
            name: "description",
            label: "Description",
            type: "textarea",
            required: !STAFF.includes(user.role),
            full: true,
            disabled: ({ modal }) => Boolean(modal?.data),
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
            required: !STAFF.includes(user.role),
            disabled: ({ modal }) => Boolean(modal?.data),
          },
          {
            name: "priority",
            label: "Priority",
            type: "select",
            options: ["low", "medium", "high", "urgent"],
            default: "",
            required: !STAFF.includes(user.role),
            disabled: ({ modal }) => Boolean(modal?.data),
          },
          {
            name: "raisedBy",
            label: "Raised By",
            default: user?.username || "",
            required: false,
            disabled: true,
          },
          {
            name: "role",
            label: "Role",
            default: user?.role || "",
            required: false,
            disabled: true,
          },
          {
            name: "status",
            label: "Status",
            type: "select",
            options: ["open", "in progress", "resolved", "closed"],
            default: "open",
            required: false,

            // During creation it is disabled because backend
            // always creates a complaint as "open".
            // During staff editing it is enabled.
            disabled: ({ modal }) => !modal?.data,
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

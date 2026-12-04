import {
  ShieldAlert,
  Award,
  Trophy,
  LifeBuoy,
  MessageSquareWarning,
  FolderOpen,
  UsersRound,
  Receipt,
  Landmark,
} from "lucide-react"
import CrudPage from "../components/CrudPage"
import { Badge } from "../components/ui"
import { useLookups, studentName } from "../hooks/useLookups"
import { useApp } from "../context/AppContext"

const STAFF = ["admin", "clerk", "supervisor"]
const STAFF_TEACHER = ["admin", "clerk", "supervisor", "teacher"]
const ALL = ["admin", "clerk", "supervisor", "teacher", "student", "parent"]

const studentOptions = (lk) =>
  (lk.students || [])
    .filter((s) => s.status === "active")
    .map((s) => ({
      value: s._id,
      label: `${s.firstName} ${s.lastName || ""} (${s.admissionNo})`,
    }))

/* ---------------- Discipline ---------------- */
export function Discipline() {
  const lookups = useLookups(["students"])
  const { user } = useApp()
  return (
    <CrudPage
      lookups={lookups}
      cfg={{
        endpoint: "/discipline",
        title: "Discipline Management",
        icon: ShieldAlert,
        addLabel: "Report Incident",
        writeRoles: STAFF_TEACHER,
        tabs: [
          {
            key: "open",
            label: "Open",
            color: "red",
            match: (r) => r.status === "open",
          },
          {
            key: "closed",
            label: "Closed",
            color: "green",
            match: (r) => r.status === "closed",
          },
        ],
        columns: [
          { key: "date", label: "Date" },
          {
            key: "studentId",
            label: "Student",
            value: (r) =>
              r.studentName || studentName(lookups.students, r.studentId),
            render: (r) => (
              <b>
                {r.studentName || studentName(lookups.students, r.studentId)}
              </b>
            ),
          },
          { key: "incident", label: "Incident" },
          {
            key: "severity",
            label: "Severity",
            render: (r) => <Badge value={r.severity} />,
          },
          { key: "actionTaken", label: "Action Taken" },
          {
            key: "parentNotified",
            label: "Parent Notified",
            render: (r) => (
              <Badge
                value={r.parentNotified ? "Yes" : "No"}
                color={r.parentNotified ? "bg-green" : "bg-gray"}
              />
            ),
          },
          {
            key: "status",
            label: "Status",
            render: (r) => <Badge value={r.status} />,
          },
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
            name: "studentId",
            label: "Student",
            type: "select",
            options: studentOptions,
            required: true,
          },
          {
            name: "incident",
            label: "Incident Description",
            type: "textarea",
            required: true,
            full: true,
          },
          {
            name: "severity",
            label: "Severity",
            type: "select",
            options: ["low", "medium", "high", "critical"],
            default: "low",
          },
          { name: "actionTaken", label: "Action Taken", full: true },
          {
            name: "parentNotified",
            label: "Parent Notified?",
            type: "checkbox",
          },
          { name: "reportedBy", label: "Reported By", default: user?.fullName },
          {
            name: "status",
            label: "Status",
            type: "select",
            options: ["open", "closed"],
            default: "open",
          },
        ],
        viewFields: (r, lk) => [
          ["Date", r.date],
          ["Student", r.studentName || studentName(lk.students, r.studentId)],
          ["Severity", r.severity],
          ["Incident", r.incident],
          ["Action Taken", r.actionTaken],
          ["Parent Notified", r.parentNotified ? "Yes" : "No"],
          ["Reported By", r.reportedBy],
          ["Status", r.status],
        ],
      }}
    />
  )
}

/* ---------------- Conduct ---------------- */
export function Conduct() {
  const lookups = useLookups(["students"])
  const { user } = useApp()
  return (
    <CrudPage
      lookups={lookups}
      cfg={{
        endpoint: "/conduct",
        title: "Conduct Register",
        icon: Award,
        addLabel: "Add Entry",
        writeRoles: STAFF_TEACHER,
        tabs: [
          {
            key: "merit",
            label: "Merits",
            color: "green",
            match: (r) => r.type === "merit",
          },
          {
            key: "demerit",
            label: "Demerits",
            color: "red",
            match: (r) => r.type === "demerit",
          },
        ],
        columns: [
          { key: "date", label: "Date" },
          {
            key: "studentId",
            label: "Student",
            value: (r) =>
              r.studentName || studentName(lookups.students, r.studentId),
            render: (r) => (
              <b>
                {r.studentName || studentName(lookups.students, r.studentId)}
              </b>
            ),
          },
          {
            key: "type",
            label: "Type",
            render: (r) => <Badge value={r.type} />,
          },
          {
            key: "points",
            label: "Points",
            render: (r) => (
              <b className={r.type === "merit" ? "txt-green" : "txt-red"}>
                {r.type === "merit" ? "+" : "−"}
                {r.points}
              </b>
            ),
          },
          { key: "note", label: "Note" },
          { key: "by", label: "Recorded By" },
        ],
        fields: [
          {
            name: "date",
            label: "Date",
            type: "date",
            default: new Date().toISOString().slice(0, 10),
          },
          {
            name: "studentId",
            label: "Student",
            type: "select",
            options: studentOptions,
            required: true,
          },
          {
            name: "type",
            label: "Type",
            type: "select",
            options: ["merit", "demerit"],
            default: "merit",
          },
          { name: "points", label: "Points", type: "number", default: 5 },
          { name: "note", label: "Note", full: true },
          { name: "by", label: "Recorded By", default: user?.fullName },
        ],
      }}
    />
  )
}

/* ---------------- Activities ---------------- */
export function Activities() {
  const lookups = useLookups(["classes"])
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
            default: "Sports",
          },
          { name: "date", label: "Date", type: "date", required: true },
          { name: "inCharge", label: "In-charge" },
          {
            name: "status",
            label: "Status",
            type: "select",
            options: ["scheduled", "completed", "cancelled"],
            default: "scheduled",
          },
          {
            name: "description",
            label: "Description",
            type: "textarea",
            full: true,
          },
        ],
      }}
    />
  )
}

/* ---------------- Helpdesk ---------------- */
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
            key: "in-progress",
            label: "In Progress",
            color: "orange",
            match: (r) => r.status === "in-progress",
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
            full: true,
          },
          {
            name: "category",
            label: "Category",
            type: "select",
            options: [
              "Portal",
              "Fees",
              "Academics",
              "Infrastructure",
              "Transport",
              "Other",
            ],
            default: "Other",
          },
          {
            name: "priority",
            label: "Priority",
            type: "select",
            options: ["low", "medium", "high"],
            default: "medium",
          },
          { name: "raisedBy", label: "Raised By", default: user?.username },
          { name: "role", label: "Role", default: user?.role },
          { name: "assignedTo", label: "Assigned To" },
          {
            name: "status",
            label: "Status",
            type: "select",
            options: ["open", "in-progress", "resolved", "closed"],
            default: "open",
          },
        ],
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

/* ---------------- Complaints ---------------- */
export function Complaints() {
  const { user } = useApp()
  return (
    <CrudPage
      cfg={{
        endpoint: "/complaints",
        title: "Complaints Management",
        icon: MessageSquareWarning,
        addLabel: "File Complaint",
        writeRoles: ALL,
        tabs: [
          {
            key: "open",
            label: "Open",
            color: "red",
            match: (r) => r.status === "open",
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
            key: "against",
            label: "Against",
            render: (r) => <Badge value={r.against} color="bg-gray" />,
          },
          {
            key: "raisedBy",
            label: "Filed By",
            render: (r) => (
              <div>
                {r.raisedBy}
                <div className="small muted">{r.role}</div>
              </div>
            ),
          },
          {
            key: "severity",
            label: "Severity",
            render: (r) => <Badge value={r.severity} />,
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
            full: true,
          },
          { name: "against", label: "Against (dept/person)", full: true },
          {
            name: "severity",
            label: "Severity",
            type: "select",
            options: ["low", "medium", "high"],
            default: "medium",
          },
          { name: "raisedBy", label: "Filed By", default: user?.username },
          { name: "role", label: "Role", default: user?.role },
          {
            name: "status",
            label: "Status",
            type: "select",
            options: ["open", "resolved", "dismissed"],
            default: "open",
          },
          {
            name: "resolution",
            label: "Resolution",
            type: "textarea",
            full: true,
          },
        ],
        viewFields: (r) => [
          ["Subject", r.subject],
          ["Against", r.against],
          ["Severity", r.severity],
          ["Filed By", `${r.raisedBy} (${r.role})`],
          ["Status", r.status],
          ["Description", r.description],
          ["Resolution", r.resolution],
        ],
      }}
    />
  )
}

/* ---------------- Documents ---------------- */
export function Documents() {
  const { user } = useApp()
  return (
    <CrudPage
      cfg={{
        endpoint: "/documents",
        title: "Documents",
        icon: FolderOpen,
        addLabel: "Add Document",
        writeRoles: STAFF,
        columns: [
          { key: "date", label: "Date" },
          { key: "title", label: "Document", render: (r) => <b>{r.title}</b> },
          {
            key: "category",
            label: "Category",
            render: (r) => <Badge value={r.category} color="bg-blue" />,
          },
          {
            key: "audience",
            label: "Audience",
            render: (r) => <Badge value={r.audience} color="bg-gray" />,
          },
          { key: "uploadedBy", label: "Uploaded By" },
          {
            key: "link",
            label: "Link",
            sortable: false,
            render: (r) =>
              r.link && r.link !== "#" ? (
                <a
                  className="link-like"
                  href={r.link}
                  target="_blank"
                  rel="noreferrer"
                >
                  Open
                </a>
              ) : (
                <span className="muted">—</span>
              ),
          },
        ],
        fields: [
          { name: "title", label: "Title", required: true, full: true },
          {
            name: "category",
            label: "Category",
            type: "select",
            options: ["General", "Exams", "HR", "Policies", "Forms"],
            default: "General",
          },
          {
            name: "audience",
            label: "Audience",
            type: "select",
            options: ["all", "students", "teachers", "parents", "staff"],
            default: "all",
          },
          {
            name: "link",
            label: "Link / URL",
            full: true,
            placeholder: "https://…",
          },
          {
            name: "date",
            label: "Date",
            type: "date",
            default: new Date().toISOString().slice(0, 10),
          },
          { name: "uploadedBy", label: "Uploaded By", default: user?.fullName },
        ],
      }}
    />
  )
}

/* ---------------- PTM ---------------- */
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
          { name: "date", label: "Date", type: "date", required: true },
          {
            name: "slots",
            label: "Slot Details",
            placeholder: "e.g. 09:00-12:00, 15 min each",
            full: true,
          },
          {
            name: "status",
            label: "Status",
            type: "select",
            options: ["scheduled", "completed", "cancelled"],
            default: "scheduled",
          },
          { name: "notes", label: "Notes", type: "textarea", full: true },
        ],
      }}
    />
  )
}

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

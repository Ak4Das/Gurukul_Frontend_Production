import { Megaphone } from "lucide-react"
import CrudPage from "../components/CrudPage"
import { Badge } from "../components/ui"
import { noticeValidationSchema } from "../schema/Notice.schema"

const STAFF = ["admin", "clerk", "supervisor"]

export function Notices() {
  return (
    <CrudPage
      cfg={{
        endpoint: "/notices",
        title: "School Notices",
        icon: Megaphone,
        addLabel: "Post Notice",
        writeRoles: STAFF,
        tabs: [
          {
            key: "published",
            label: "Published",
            color: "green",
            match: (r) => r.status === "published",
          },
          {
            key: "draft",
            label: "Draft",
            color: "gray",
            match: (r) => r.status === "draft",
          },
        ],
        columns: [
          { key: "date", label: "Date" },
          { key: "title", label: "Title", render: (r) => <b>{r.title}</b> },
          {
            key: "audience",
            label: "Audience",
            render: (r) => <Badge value={r.audience} color="bg-blue" />,
          },
          { key: "postedBy", label: "Posted By" },
          {
            key: "status",
            label: "Status",
            render: (r) => <Badge value={r.status} />,
          },
        ],
        fields: [
          { name: "title", label: "Title", required: true, full: true },
          {
            name: "content",
            label: "Content",
            required: true,
            type: "textarea",
            full: true,
          },
          {
            name: "audience",
            label: "Audience",
            type: "select",
            options: ["all", "students", "teachers", "parents"],
            default: "all",
          },
          {
            name: "date",
            label: "Date",
            type: "date",
            default: new Date().toISOString().slice(0, 10),
          },
          {
            name: "status",
            label: "Status",
            type: "select",
            options: ["published", "draft"],
            default: "",
            required: true
          },
        ],
        validationSchema: noticeValidationSchema,
        viewFields: (r) => [
          ["Title", r.title],
          ["Audience", r.audience],
          ["Date", r.date],
          ["Posted By", r.postedBy],
          ["Notice", r.content],
        ],
      }}
    />
  )
}

import * as Yup from "yup"

export const helpdeskTicketValidationSchema = Yup.object({
  subject: Yup.string()
    .trim()
    .required("Subject is required"),

  description: Yup.string()
    .trim()
    .required("Description is required"),

  category: Yup.string()
    .oneOf(
      [
        "Academic",
        "Fees & Finance",
        "Transport",
        "Library",
        "IT & Portal",
        "Hostel",
        "General Query",
        "Other",
      ],
      "Invalid category"
    )
    .default("General Query"),

  priority: Yup.string()
    .oneOf(
      ["low", "medium", "high", "urgent"],
      "Invalid priority"
    )
    .default("medium"),

  status: Yup.string()
    .oneOf(
      ["open", "in progress", "resolved", "closed"],
      "Invalid status"
    )
    .default("open"),

  raisedBy: Yup.string()
    .required("Raised by is required"),

  role: Yup.string()
    .oneOf(
      ["student", "parent", "teacher", "staff", "admin"],
      "Invalid role"
    ),

  assignedTo: Yup.string()
    .trim()
    .required("Assigned to is required"),
})
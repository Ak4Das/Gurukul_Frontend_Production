import * as Yup from "yup"

export const helpdeskTicketValidationSchema = Yup.object({
  subject: Yup.string().trim().required("Subject is required"),

  description: Yup.string().trim().required("Description is required"),

  category: Yup.string()
    .oneOf(
      [
        "Academic",
        "Fees & Finance",
        "Transport",
        "IT & Portal",
        "Hostel",
        "General Query",
        "Other",
      ],
      "Invalid category",
    )
    .required("Category is required"),

  priority: Yup.string()
    .oneOf(["low", "medium", "high", "urgent"], "Invalid priority")
    .required("Priority is required"),

  status: Yup.string()
    .oneOf(["open", "in progress", "resolved", "closed"], "Invalid status")
    .required("Status is required"),

  raisedBy: Yup.string().required("Raised by is required"),

  role: Yup.string()
    .oneOf(["student", "parent", "teacher", "staff", "admin"], "Invalid role")
    .required("Role is required"),

  assignedTo: Yup.string().trim().required("Assigned to is required"),
})

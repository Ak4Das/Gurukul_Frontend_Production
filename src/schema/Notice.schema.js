import * as Yup from "yup"

export const noticeValidationSchema = Yup.object({
  title: Yup.string().trim().required("Title is required"),

  content: Yup.string().trim().required("Content is required"),

  date: Yup.string().matches(
    /^\d{4}-\d{2}-\d{2}$/,
    "Date must be in YYYY-MM-DD format",
  ),

  status: Yup.string().oneOf(
    ["draft", "published", "archived"],
    "Invalid status",
  ),

  audience: Yup.string().oneOf(
    ["all", "students", "teachers", "parents", "staff"],
    "Invalid audience",
  ),
})

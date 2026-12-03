import * as Yup from "yup"

export const calendarEventValidationSchema = Yup.object({
  title: Yup.string()
    .trim()
    .required("Event title is required"),

  type: Yup.string()
    .oneOf(
      ["holiday", "event", "exam", "meeting", "other"],
      "Invalid event type"
    ),

  date: Yup.string()
    .matches(
      /^\d{4}-\d{2}-\d{2}$/,
      "Date must be in YYYY-MM-DD format"
    ),

  description: Yup.string()
    .trim()
    .default(""),
})
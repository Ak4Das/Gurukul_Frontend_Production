import * as Yup from "yup"

export const lessonPlanValidationSchema = Yup.object({
  teacherName: Yup.string().trim().required("Teacher name is required"),

  classId: Yup.string(),

  subjectId: Yup.string(),

  date: Yup.string().matches(
    /^\d{4}-\d{2}-\d{2}$/,
    "Date must be in YYYY-MM-DD format",
  ),

  topic: Yup.string().trim().required("Topic is required"),

  objectives: Yup.string().trim().default(""),

  activities: Yup.string().trim().default(""),

  homework: Yup.string().trim().default(""),

  status: Yup.string()
    .oneOf(
      ["planned", "in_progress", "completed", "cancelled"],
      "Invalid status",
    )
    .default("planned"),
})

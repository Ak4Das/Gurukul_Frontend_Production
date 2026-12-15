import * as Yup from "yup"

export const logbookValidationSchema = Yup.object({
  teacherName: Yup.string().trim(),

  classId: Yup.string().required("Class id is required"),

  subjectId: Yup.string().required("Subject is required"),

  date: Yup.string().matches(
    /^\d{4}-\d{2}-\d{2}$/,
    "Date must be in YYYY-MM-DD format",
  ),

  topicCovered: Yup.string().trim().required("Topic covered is required"),

  homeworkGiven: Yup.string().trim().default(""),

  remarks: Yup.string().trim().default(""),
})

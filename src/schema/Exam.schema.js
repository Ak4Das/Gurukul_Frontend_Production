import * as Yup from "yup"

export const examValidationSchema = Yup.object({
  name: Yup.string().trim().required("Exam name is required"),

  type: Yup.string()
    .oneOf(
      ["Quarterly", "Half Yearly", "Annual", "Mock Test"],
      "Invalid exam type",
    )
    .required("Exam type is required"),

  startDate: Yup.string()
    .matches(/^\d{4}-\d{2}-\d{2}$/, "Start date must be in YYYY-MM-DD format")
    .required("Start date is required"),

  endDate: Yup.string()
    .matches(/^\d{4}-\d{2}-\d{2}$/, "End date must be in YYYY-MM-DD format")
    .required("End date is required")
    .test(
      "end-date-after-start-date",
      "End date must be greater than start date",
      function (endDate) {
        const { startDate } = this.parent

        if (!startDate || !endDate) return true

        return new Date(endDate) > new Date(startDate)
      },
    ),

  status: Yup.string()
    .oneOf(["scheduled", "ongoing", "completed"], "Invalid exam status")
    .default("scheduled"),

  classIds: Yup.array()
    .of(Yup.string().required("Class ID is required"))
    .min(1, "At least one class is required")
    .required("Classes are required"),

  academicYear: Yup.string(),
})
